# Gameplay State Machines and Invariants

## Purpose

This document converts game rules into server-authoritative transitions. Every transition is executed in a database transaction and is safe to retry.

## Global time model

- The server stores timestamps in UTC.
- Military arrival times are normalized to whole-minute world ticks.
- Economy and queue timestamps may retain full precision internally.
- Clients display the authoritative server time and never calculate final outcomes.
- A world-speed multiplier affects configured durations, not wall-clock ordering.

## Durable scheduled actions

Every delayed action uses a common record:

- `id`
- `worldId`
- `kind`
- `entityId`
- `executeAt`
- `state`: `pending | claimed | completed | cancelled | failed`
- `attemptCount`
- `leaseExpiresAt`
- `idempotencyKey`
- `payloadVersion`
- `lastError`

Transition rules:

1. `pending -> claimed` when a worker claims a due action.
2. `claimed -> completed` after the domain transaction commits.
3. `claimed -> pending` when a lease expires before completion.
4. `pending | claimed -> cancelled` only through an authorized domain transition.
5. `claimed -> failed` after the configured retry limit.

Invariants:

- `idempotencyKey` is unique.
- A completed action is never executed again.
- Domain effects and action completion commit in the same transaction.
- Worker crashes can delay an action but cannot lose or duplicate it.

## Timestamp-based resource production

Resource production is materialized whenever a settlement resource balance is read for mutation.

Inputs:

- Stored amount
- `lastAccruedAt`
- Assigned workers
- Production-building level
- Configured base output per worker and level-efficiency multiplier
- Terrain multiplier
- World-speed multiplier
- Granary capacity for food
- Warehouse capacity for wood, stone, and iron
- Remaining gold reserve

Elapsed production is:

`assigned workers × base output per worker × level-efficiency multiplier × terrain multiplier × world-speed multiplier × elapsed time`

Transition:

1. Lock the settlement economy row.
2. Calculate elapsed production since `lastAccruedAt`.
3. Clamp food to granary capacity.
4. Clamp wood, stone, and iron to warehouse capacity.
5. Add produced gold with no storage cap, limited only by the remaining reserve.
6. Decrease the unmined reserve by the gold added.
7. Materialize food upkeep and starvation if the transition requires current food state.
8. Set `lastAccruedAt` to the transaction’s server timestamp.
9. Apply the requested spend or assignment change.

Production is never driven by one scheduled job per settlement.

Resource buildings impose no worker-assignment cap. Allocation is constrained only by the settlement's available workers and the invariant that each worker has at most one assignment. Gold uses a fixed `1.00x` building-efficiency multiplier and remains constrained by its finite reserve.

## Food upkeep and starvation

Food upkeep is materialized whenever a settlement economy row is read for mutation and whenever a scheduled starvation check is due.

Inputs:

- Stored food in the granary
- Food production since last accrual
- Workers and civilian specialists assigned to the settlement
- Troop cohorts currently fed by the settlement
- Accepted support fed by the settlement
- World food-upkeep multiplier
- Default starvation priority from world configuration

Transition:

1. Lock the settlement economy row and fed population rows.
2. Calculate elapsed food requirement since `lastFoodUpkeepAt`.
3. Subtract food from the granary.
4. If stored food is insufficient, apply deterministic starvation according to the configured default priority.
5. Persist population losses and immutable starvation report entries.
6. Set `lastFoodUpkeepAt` to the transaction’s server timestamp.

Invariants:

- Food never becomes negative.
- A population unit is fed by exactly one source at a time: a settlement granary or movement provisions.
- Starvation is deterministic and retry-safe.
- The private slice does not need custom per-settlement starvation policies.
- UI-facing economy reads can preview time to starvation without mutating state unless a command requires materialization.

## Construction projects

States:

- `paused`
- `building`
- `completed`
- `cancelled`

Transitions:

- A valid request spends resources upfront and creates a project with required worker-hours, completed worker-hours, assigned workers, and `lastProgressAt`.
- Several projects can be active at the same time. Each project has its own assigned workers.
- Before any construction mutation, elapsed progress is materialized per project as:

  `completed worker-hours += assigned construction workers × elapsed time`

- A project with at least one assigned worker is `building`.
- Assigning zero workers transitions `building -> paused` without losing progress.
- Assigning workers to a paused project transitions `paused -> building`.
- Increasing or decreasing assigned workers materializes current progress first.
- Completion raises that project's building level or completes its repair.
- Cancelling a building or paused project frees its assigned workers and returns the configured portion of invested resources.
- A ruined headquarters can always start its emergency repair.

Invariants:

- Every building enabled for the world is available for construction from settlement creation.
- Settlement creation constructs tier-1 Headquarters or Town Hall, warehouse, granary, farm, lumber production building, stone quarry, iron mine, gold mine, and the market.
- A building has at most one active project.
- Headquarters or Town Hall uses a 5-tier cap but does not gate other building construction.
- A building level changes only on completion.
- Every Headquarters or Town Hall tier upgrade applies its configured worker grant exactly once in the same transaction as the completed upgrade.
- A worker is assigned to at most one production building or one active construction project.
- The sum of production assignments and construction assignments cannot exceed the settlement population.
- Construction workers consume food and produce no resources.
- Construction progress never decreases when worker allocation changes.
- Resource spending, cancellation refunds, and worker release are transactional and idempotent.
- Structural hit points and building level are independent.
- Repairing restores hit points without changing level.

## Worker grants

Workers are not manually recruited in the private slice.

Grant sources:

- Headquarters or Town Hall upgrades to tiers 2 through 5
- Future development milestones, deferred beyond the initial MVP

Rules:

- A worker grant is applied transactionally when its source milestone completes.
- A grant source can apply at most once per settlement.
- Granted workers are generic and immediately available for assignment.
- New workers begin food upkeep immediately.
- Grant values come from world configuration.

## Recruitment queues

Each military building has an independent queue.

States:

- `queued`
- `training`
- `completed`
- `cancelled`

Rules:

- Recruitment spends configured resources when the queue entry is accepted.
- All MVP units associated with a military building are recruitable at building level 1.
- Building levels 2 through 5 improve recruitment speed without changing unit availability.
- Completed troops use the recruiting settlement as home and current station.
- No hard population capacity is reserved for recruitment.
- If completing a queue would immediately put the settlement into a food deficit, the command still succeeds but the UI must warn before submission.
- Queue completion is idempotent.

## Movement

Movement kinds:

- `relocation`
- `support`
- `return`
- `scout`
- `operation_contingent`

States:

- `scheduled`
- `travelling`
- `turning_back`
- `arrived`
- `resolved`
- `cancelled`

Common transitions:

1. `scheduled -> travelling` at departure.
2. `travelling -> turning_back` when an authorized recall occurs.
3. `travelling -> arrived` at the normalized arrival tick.
4. `arrived -> resolved` after destination-specific effects commit.
5. `scheduled -> cancelled` before departure when the parent action is cancelled.

Invariants:

- Unit ownership never changes merely because a movement exists.
- The movement stores immutable origin coordinates and current destination coordinates.
- Travel duration is calculated by the server from distance and the slowest included unit.
- A movement cannot contain more units than are available at its current station.
- Units locked in one movement cannot be locked elsewhere.
- A recalled movement travels back from its computed current route position; it does not teleport.
- Provisioned movements store committed food supply and consume it over travel time.
- A movement that runs out of provisions applies deterministic expedition starvation according to its configured priority.

## Relocation

Relocation permanently changes a troop cohort’s home settlement.

Creation transaction:

1. Validate that origin and destination belong to the player.
2. Validate the selected cohorts are available at the origin station.
3. Validate the chosen provisions are available in the supplying granary and within the configured provision cap.
4. Commit provisions to the movement.
5. Set the destination as the cohort’s committed home for relocation and ownership-change rules.
6. Stop ordinary settlement upkeep for the relocating cohorts.
7. Lock the cohort into the relocation movement.

Arrival:

- Destination becomes the current station.
- Destination becomes the ordinary food-upkeep source.
- Unused provisions are added to the destination granary, subject to granary capacity.

Destination ownership change:

1. Attempt to reroute the movement’s cohorts to another settlement owned by the player.
2. Prefer nearest valid settlements.
3. Update home settlement and destination for each surviving split cohort.
4. Lose cohorts only if no owned destination remains.

Capturing the relocation’s origin has no effect because home changed when relocation was ordered.

## Support

Support changes current station but not home or ownership.

Rules:

- Support is created as a request that must be accepted by the receiving player before launch.
- The request shows troop composition, sender-allocated supply, arrival time, and expected host food upkeep.
- Sender-allocated supply feeds the support journey and can continue feeding support after arrival until exhausted.
- On arrival, the host settlement gains the cohort for defensive combat.
- After sender-allocated supply is exhausted, accepted support consumes food from the host settlement.
- The owner can recall or redirect support.
- The host can dismiss support, which creates a return movement.
- The host cannot redirect, sell, relocate, or commit the cohort.
- The owner can explicitly commit stationed support to an offensive operation.
- The owner cannot attack a settlement while their support is stationed there.
- The owner cannot spend host food for an outgoing support movement unless the host explicitly approves the provision withdrawal.

If the destination changes owner before arrival, support turns back.

If conquest succeeds at the supported settlement, defending support is part of the defeated force and is lost.

## Scout mission

States:

- `travelling_out`
- `resolving`
- `travelling_back`
- `completed`
- `destroyed`

Resolution:

1. Compare scout strength with the target’s counter-scout strength.
2. Determine revealed information tiers from configuration.
3. Apply deterministic scout casualties.
4. Persist a snapshot report.
5. Return survivors.

Reports never update retroactively when the target later changes.

## Operation

States:

- `draft`
- `collecting`
- `ready`
- `launched`
- `recalled`
- `resolving`
- `resolved`
- `cancelled`
- `failed`

### Draft and collecting

- Leader declares objective, target, desired arrival minute, and conquest beneficiary.
- Squad members receive requests.
- Contributors pledge exact cohorts from a current station.
- Pledged cohorts are soft-reserved and cannot be pledged elsewhere.
- Contributors can modify or withdraw before launch.
- A contribution that cannot meet the proposed arrival exposes the earliest possible arrival.
- The leader can move the operation arrival later before launch.

### Launch

One transaction:

1. Revalidate target, objective, permissions, cohorts, and provisions.
2. Require exactly one beneficiary-owned noble for conquest.
3. Lock all committed cohorts.
4. Calculate each departure time.
5. Commit per-contingent provisions from the selected supplying granaries.
6. Create departure and resolution actions.
7. Freeze target, objective, beneficiary, and arrival tick.
8. Set state to `launched`.

Contributors cannot recall individually after launch.

### Recall

- Leader can recall until the resolution worker transitions the operation to `resolving`.
- Undeparted contingents are unlocked.
- Travelling contingents enter `turning_back`.
- Operation becomes `recalled` after all contingents are accounted for.

### Resolution

1. Atomically transition `launched -> resolving`.
2. Gather contingents that validly reached the target.
3. Gather target garrison and support valid at that tick.
4. Execute siege.
5. Execute deterministic army combat.
6. Execute raid or conquest objective.
7. Create immutable participant reports.
8. Create survivor return movements.
9. Transition to `resolved` or `failed`.

The operation resolution has a unique idempotency key.

## Watchtower detection

Every minute, the detection worker evaluates travelling hostile movements against relevant watchtower ranges.

Rules:

- Detection is derived visibility, not movement ownership.
- A detection record is unique per viewer scope and movement.
- Detection can advance through tiers but never regress.
- Higher tiers reveal only configured fields.
- Squad sharing duplicates visibility through authorization, not copied movement data.
- Destroying a watchtower stops future detection upgrades but does not erase information already observed.

## Combat resolution

### Phase 1: siege

- Rams apply deterministic damage to wall structural hit points.
- Catapults apply deterministic damage to the declared building target.
- Siege occurs even if attackers later lose.
- Intact fortifications mitigate configured siege damage.
- Zero-hit-point buildings become ruins without losing level.

### Phase 2: army rounds

For every round:

1. Build aggregate cohorts by unit type and owner.
2. Calculate each type’s attack contribution.
3. Apply explicit counter multipliers.
4. Apply armor mitigation.
5. Apply simultaneous damage to opposing cohorts.
6. Convert damage to deterministic casualties.
7. Distribute each unit type’s casualties proportionally across owners.
8. Continue until one side has no surviving combat force.

Rules:

- The losing side is fully lost.
- Mutual destruction is a defensive success.
- Scouts and siege use configured combat participation values.
- Ownership never changes target priority.
- Rounding uses one documented deterministic rule.

## Raid resolution

Preconditions:

- Attacker won army combat.
- At least one surviving unit has carrying capacity.

Transition:

1. Materialize current target resources.
2. Subtract protected ordinary-resource reserves.
3. Treat stored gold as fully lootable.
4. Apply configured resource priority.
5. Clamp total loot to surviving carrying capacity.
6. Divide loot between owners by surviving contributed carrying capacity.
7. Attach loot to return movements.

Loot becomes available only when the carrying movement reaches a valid owned settlement.

## Conquest resolution

Preconditions:

- Objective is conquest.
- Exactly one attacking noble reached combat.
- Attackers won.
- Noble survived.
- Surviving occupation power exceeds settlement resistance.

One ownership-transfer transaction:

1. Lock target settlement and relevant player rows.
2. Revalidate current owner and beneficiary.
3. Remove the displaced governing noble, if present.
4. Transfer that noble’s bound gold to settlement spoils.
5. Assign the attacking noble as governor.
6. Transfer local buildings, resources, unmined gold, workers, merchants, and sheltered civilians.
7. Process local defending troops as defeated.
8. Cancel market state if that later system exists.
9. Process movements affected by the ownership change.
10. Update player elimination state if the old owner lost their final settlement.
11. Commit ownership and report snapshots.

If a precondition fails after victory, the result is a raid and the surviving noble returns with its gold still bound.

## Ownership-change movement policy

- Incoming hostile attacks continue against the new owner.
- Incoming support turns back.
- Incoming relocations reroute across valid owned destinations; cohorts are lost only if no owned destination remains.
- Outgoing relocation continues because its home changed at order creation.
- Deployed cohorts whose home was captured are rehomed across remaining owned settlements and add to those settlements' food requirement.
- Rehomed attack and support cohorts continue their command.
- If the old owner has no settlement left, remaining cohorts and movements are removed.

## Neutral settlement behavior

Neutral AI uses a constrained periodic decision action:

1. Materialize resources.
2. Choose one allowed economic or defensive upgrade.
3. Recruit from an allowed defensive mix.
4. Reassign workers within configured bounds.
5. Schedule its next decision.

Neutral AI never creates hostile movements, support, squads, operations, trades, or nobles.

## Same-tick ordering

For one settlement and minute:

1. Complete friendly relocation and support arrivals.
2. Apply recalls that committed before the resolution claim.
3. Resolve hostile operations in a deterministic server order.
4. Re-read ownership and defenders before each operation.
5. Apply ownership-change policies before the next operation.

The private slice records collisions involving multiple independent hostile operations for review. If this ordering creates undesirable outcomes, a later simultaneous multi-attacker battle design will replace it.

## Cross-system invariants

- No unit exists in more than one station, movement, queue result, or operation commitment.
- Every worker, troop, merchant, and accepted support cohort has exactly one active food source: settlement granary, movement provisions, or starvation state.
- Movement provisions are reserved exactly once and cannot be spent by a settlement while in transit.
- Gold is always unmined, stored, in transit, looted in transit, or bound to one noble.
- Total world gold changes only when settlements are generated; normal gameplay conserves it.
- Resources never become negative.
- One settlement has one owner and at most one governing noble.
- One operation has one immutable target after launch.
- One conquest operation has exactly one immutable beneficiary.
- One scheduled effect has one idempotency key.
- Reports are immutable snapshots.
- Administrative actions are authenticated, authorized, and audited.
