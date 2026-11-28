# Solo 2–3 Month Vertical-Slice Roadmap

## Delivery strategy

Build and prove the game locally, then deploy when the private test needs a shared world.

The roadmap assumes approximately 10–12 focused weeks for one developer. It is ordered by dependency and risk, not by visual completeness.

The settlement is the playable foundation. Economy, construction, and local recruitment come first. The map comes next. Movement, trade, support, operations, and combat come after settlements have coordinates to interact across.

## Scope guardrails

The private slice includes:

- One civilization
- One private accelerated world
- 10–30 invited testers
- Settlement economy and buildings
- Base units
- Basic squads
- Movements, support, and relocation
- Operations
- Watchtowers and scouting
- Combat, siege, raids, and conquest
- Neutral defensive AI
- Minimal administration and telemetry

Do not add during this roadmap:

- Merchant-based trade delivery
- Full alliances or diplomacy
- Cohesion bonuses
- World victory
- Multiple civilizations
- Technologies
- Headquarters or Town Hall economic and military branch bonuses
- Monetization
- Co-management
- Production-grade anti-cheat
- Public onboarding
- Guided new-player tutorial
- Trade and transfer anti-grief safeguards

## Milestone 0: repository foundation

Target: days 1–5

Deliver:

- npm workspace structure — done
- React/Vite client — done
- Fastify server — done
- Worker entry point — done
- Shared contracts package — done
- Shared config package
- PostgreSQL schema and migrations — done
- Managed authentication integration — done
- Health endpoints — done
- Structured logging — done
- Minimal CI for typecheck and migrations — done

Thin path:

1. Tester signs in. — done
2. Server maps a Clerk identity to a player. — done
3. Client loads the player's world and settlement. — done
4. WebSocket connects.
5. Worker completes one test scheduled action.

Exit gate:

- A signed-in player can use the local web app and API. — done
- One database migration can be applied and rolled back safely. — done

## Milestone 1: settlement economy foundation

Target: week 2

Deliver:

- World configuration snapshot — done
- Player and settlement creation — done
- Starting resource storage — done
- Starting constructed-building set — done
- Resource and gold-reserve storage — done
- Timestamp-based production — done
- Villager assignment — done
- Unlimited assignment to each resource building, constrained only by available settlement workers — done
- Production-building level multipliers applied to output per worker — done
- Five Headquarters or Town Hall tiers with worker grants on every tier upgrade — done
- Food upkeep for villagers and recruited troops — done
- Granary and warehouse capacity from building level — done
- Minimal settlement verification page — done
- Settlement overview shell — after the map, when the page has to present a selected settlement
- Basic admin resource and worker grants — with administration, before the private test

Tests:

- Production across logout and restart
- Warehouse clamping
- Granary clamping
- Food-upkeep preview
- Gold-reserve conservation
- Only configured starting buildings exist at settlement creation
- Concurrent worker assignment
- Assigning all available workers to one resource building
- Per-worker output increases after a production-building upgrade
- Every Headquarters or Town Hall tier upgrade grants workers exactly once

Exit gate:

- A player can manage one settlement from creation through stable production and food upkeep.
- Two testers can independently manage settlements without requiring map or movement systems.

## Milestone 2: settlement development, buildings, and recruitment

Target: finished before the map

Headquarters tiers do not unlock other buildings. Every included building can be constructed from the start.

Deliver:

- Tier worker-grant completion — done
- Concurrent construction projects — done
- Upfront construction resource spend — done
- Worker-hour construction progress — done
- Dynamic construction-worker allocation and pausing — done
- Progress-based construction cancellation, from a full refund down to 50% — done
- Resource buildings and their output multipliers — done
- Granary and warehouse upgrades — done
- All included buildings unlocked from settlement creation — done
- Configured building level caps — done
- Wall defense, hit points, and watchtower radius stored on each level — done
- Troop definitions — done
- Garrison counts — done
- Per-building recruitment queues that complete one troop at a time — done
- All MVP units available from recruitment-building level 1 — done
- Recruitment-speed increases across 5 military-building levels — done
- Minimal garrison and recruitment controls — done
- Repair queue — with siege, when a building can be damaged
- Ruined state and emergency headquarters repair — with siege
- Durable completion while nobody is viewing the settlement — with movement, when arrivals must finish unattended
- Instant gold-quoted market trades — with inter-settlement interaction, after the map

Tests:

- Production across logout and restart
- Warehouse and granary clamping after an upgrade
- Gold-reserve conservation
- Construction pause, resume, and progress-based refund
- Recruitment completion and speed changes
- Headquarters grant applied once per tier

Exit gate:

- A settlement can develop its economy, construct any included building, and recruit every base unit without a map. — met by the current local build

The ruined-headquarters repair test moves to siege.

## Milestone 3: world generation, coordinates, and map

Target: the next milestone, about one week

Deliver:

- Procedural settlement coordinate placement — provisional, in place
- Exactly two neutral settlements per player, each closer to that player than to anyone else — provisional, in place
- Players placed at random, at least 8 apart, growing outward from the center — provisional, in place
- Unique coordinate enforcement — done
- Straight-line distance calculation — done
- Minimal map with settlement selection and distance preview — done
- Final generation shape, density, spacing, region size, and neutral count — deferred until the provisional map has been used
- Region assignment and settlement ownership display — after that generation decision
- Admin world reset and coordinate inspection — with the admin world controls

Tests:

- Deterministic generation from the same world configuration
- No duplicate coordinates
- Player and neutral settlement ratios match configuration
- Distance calculations use persisted coordinates
- Coordinates survive logout and server restart

Exit gate:

- Multiple player and neutral settlements exist on one persistent coordinate map.
- A player can inspect settlements and preview distances before any movement system exists.

## Milestone 4: inter-settlement movement and trade

Target: about two weeks after the map

Deliver:

- Instant gold-quoted market trades for resources and ordinary troops, with no merchants
- Current station and home settlement
- Coordinate travel
- Minute-normalized arrival
- Relocation
- Support
- Support request acceptance
- Recall, redirect, and provision reservations
- Movement list UI
- Starvation rules for villagers and troops, once the loss rules are decided

Tests:

- Travel duration from persisted coordinates
- Competing provision reservations
- Origin capture invariants with fixtures
- Support request acceptance, host dismissal, and host-approved provisions
- Worker restart during movement arrival

Exit gate:

- Players can recruit, relocate, support, recall, and redirect without duplicate or missing cohorts.

## Milestone 5: squads and operation preparation

Target: about one week after movement and trade

Deliver:

- Basic squads and invitations
- Commander role
- Squad chat or minimal operation message feed
- Operation drafts
- Objectives and targets
- Squad invitations
- Contribution selection
- Contributor provision selection
- Soft cohort reservations
- Delay requests
- Operation timeline UI

Tests:

- Conflicting contribution attempts
- Contributor withdrawal
- Stale station or cohort state
- Invalid conquest composition

Exit gate:

- Three testers can prepare one valid operation from different origins.

## Milestone 6: launch, scheduling, and recall

Target: about one week after operation preparation

Deliver:

- Durable completion of construction, recruitment, and movement while the settlement is not open
- Atomic operation launch
- Contingent departure schedule
- Troop locking
- Leader recall
- Turning-back movements
- Operation resolution claim
- Outbox events
- WebSocket invalidations

Reliability exercise:

- Terminate API during launch.
- Terminate worker during departure.
- Retry operation resolution.

Exit gate:

- A launched operation retains every commitment and resolves no more than once.

## Milestone 7: deterministic combat and reports

Target: about one week after launch and recall

Deliver:

- Pure combat package
- Counter and armor calculations
- Aggregate rounds
- Ownership-proportional casualties
- Mutual destruction
- Participant report snapshots
- Friendly aggregate and intelligence-limited enemy views
- Combat-explanation UI

Tooling:

- Command-line combat simulator
- Golden test fixtures
- Batch composition comparison

Exit gate:

- Testers can run controlled battles and reports reconcile exactly with state changes.

## Milestone 8: siege and raiding

Target: about one week after combat

Deliver:

- Repair queue
- Ruined state and emergency headquarters repair
- Wall mitigation
- Ram damage
- Catapult target and building HP
- Ruined building behavior
- Raid resource protection
- Carrying capacity
- Contributor loot allocation
- Loot return movements

Tests:

- Losing siege still damages target
- Loot cannot exceed capacity
- Loot is not available before return
- Gold remains conserved

Exit gate:

- A multi-player raid completes end to end with correct siege, casualties, loot, and reports.

## Milestone 9: nobles and conquest

Target: about one week after siege and raiding

Deliver:

- Gold extraction completion path
- Noble building and training
- Bound noble gold
- Occupation power and resistance
- Transactional ownership transfer
- Displaced noble spoils
- Incoming movement policy
- Rehoming and food-source reassignment
- Final-settlement elimination

Reliability exercise:

- Restart worker during conquest.
- Run two attacks against one target tick.
- Reattempt completed conquest action.

Exit gate:

- Successful and failed conquests conserve gold and preserve all troop, food-source, and provision invariants.

## Milestone 10: watchtowers, scouting, and neutral AI

Target: about one week after conquest

Deliver:

- Watchtower detection worker
- Three nested detection ranges expanded across 5 Watchtower levels
- Detection tiers
- Incoming notifications
- Scout missions and reports
- Neutral settlement economy policy
- Neutral defensive construction and recruitment
- Admin inspection for AI decisions

Exit gate:

- Fast and slow operations produce understandable differences in warning time.
- Neutral settlements become stronger without launching hostile actions.

## Milestone 11: validation, stabilization, deployment, and private test

Target: about two weeks after scouting, ending the private slice roughly ten weeks from the map

Deploy only after the local operation loop is stable enough for invited testers.

Deliver:

- Telemetry events and contributor/leader funnels
- Scheduled-action health view
- State-integrity checks
- Error and stale-state flows
- Essential narrow-screen and accessibility pass
- Tester instructions and surveys
- Hosted web app, API, worker, and PostgreSQL database
- Production Clerk keys and private environment variables
- Restart test: the deployed API and worker recover without losing scheduled actions

Activities:

- Seed test world
- Run scripted scenarios
- Fix state-integrity defects first
- Run 7–14 day invited test
- Review operation funnel every three days
- Adjust configuration only through controlled world resets
- Produce end-of-test hypothesis report

Exit gate:

- Every success threshold in `VALIDATION_PLAN.md` can be measured.
- An administrator can diagnose a stuck action without SQL access.
- No critical integrity defect remains.
- Operation comprehension thresholds are measured.
- A clear proceed, revise, or stop decision is documented.

## Critical path

The critical dependency chain is:

1. Authoritative persistence — done
2. Settlement economy, construction, and local recruitment — done
3. Persistent world coordinates and distance calculation
4. Movement, instant trade, food sources, and provisions
5. Durable completion of actions while nobody is watching
6. Operation locking
7. Idempotent combat
8. Transactional conquest

Do not polish later screens while an earlier invariant is unreliable.

## Scope-cut order

If schedule slips, cut in this order:

1. Squad chat; keep operation feed only
2. Advanced scouting tiers; keep basic scouting
3. Neutral-AI building strategy; use scripted defensive growth
4. Catapult targeting variety; use one target category
5. Responsive mobile refinements beyond essential actions
6. Rich combat explanations; keep numerical report

Do not cut:

- Durable actions
- Food-source, provision, and cohort invariants
- Multi-origin operations
- Operation recall
- Deterministic combat
- Raid
- Conquest
- Admin recovery

## Risk register

### Operation complexity

Risk:

- Too many states and permissions create confusing UI.

Mitigation:

- Build operation timeline early.
- Test contribution flow before combat is complete.

### Scheduled-action correctness

Risk:

- Retries duplicate troops, casualties, loot, or conquest.

Mitigation:

- Unique idempotency keys.
- Transactional completion.
- Kill-process integration tests.

### Combat balance

Risk:

- One composition dominates before the operation concept can be evaluated.

Mitigation:

- Pure simulator.
- Config-only changes.
- Controlled scenario testing.

### Conquest transaction size

Risk:

- Ownership transfer touches many systems and deadlocks.

Mitigation:

- Fixed lock order.
- Focused ownership-change service.
- Retry tests with concurrent arrivals.

### Solo-developer scope

Risk:

- Admin, telemetry, and UI polish consume core-system time.

Mitigation:

- Minimal admin workflows.
- Functional presentation.
- Follow scope-cut order.

## Post-slice sequence

If the operation hypothesis is supported:

1. Merchant-based trade delivery
2. Full squad permissions
3. Alliances and private diplomacy
4. Cohesion bonus
5. World-domination victory
6. Co-management and fair-play enforcement
7. Trade and transfer anti-grief safeguards
8. Guided new-player tutorial and public onboarding
9. Multiple civilizations
10. Monetization

Do not begin post-slice systems until the validation report supports continuing.
