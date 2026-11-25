# Solo 2–3 Month Vertical-Slice Roadmap

## Delivery strategy

Build and prove the game locally, then deploy when the private test needs a shared world.

The roadmap assumes approximately 10–12 focused weeks for one developer. It is ordered by dependency and risk, not by visual completeness.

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

- Markets
- Full alliances or diplomacy
- Cohesion bonuses
- World victory
- Multiple civilizations
- Technologies
- Monetization
- Co-management
- Production-grade anti-cheat
- Public onboarding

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

## Milestone 1: world, settlement, and economy

Target: week 2

Deliver:

- World configuration snapshot — done
- Player and settlement creation — done
- Starting resource storage — done
- Procedural coordinate placement
- Resource and gold-reserve storage — done
- Timestamp-based production — done
- Villager assignment — done
- Food upkeep — done
- Granary and warehouse capacity — done
- Settlement overview shell
- Admin world reset and test grants

Tests:

- Production across logout and restart
- Warehouse clamping
- Granary clamping
- Food-upkeep preview
- Gold-reserve conservation
- Concurrent worker assignment

Exit gate:

- Two testers can enter the same local world and independently manage settlements.

## Milestone 2: buildings and queues

Target: week 3

Deliver:

- Headquarters prerequisites
- Construction queue
- Repair queue
- Resource buildings
- Granary and warehouse upgrades
- Military-building unlocks
- Structural hit points and ruined state
- Durable queue-completion actions

Tests:

- Duplicate completion retry
- Queue cancellation
- Ruined headquarters emergency repair
- Resource spend idempotency

Exit gate:

- A settlement can progress from spawn to its first military building without administrator intervention.

## Milestone 3: troops and ordinary movements

Target: week 4

Deliver:

- Troop cohorts
- Recruitment queues
- Unit configuration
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

- Competing provision reservations
- Origin capture invariants with fixtures
- Support request acceptance, host dismissal, and host-approved provisions
- Worker restart during movement arrival

Exit gate:

- Players can recruit, relocate, support, recall, and redirect without duplicate or missing cohorts.

## Milestone 4: squads and operation preparation

Target: week 5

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

## Milestone 5: launch, scheduling, and recall

Target: week 6

Deliver:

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

## Milestone 6: deterministic combat and reports

Target: week 7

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

## Milestone 7: siege and raiding

Target: week 8

Deliver:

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

## Milestone 8: nobles and conquest

Target: week 9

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

## Milestone 9: watchtowers, scouting, and neutral AI

Target: week 10

Deliver:

- Watchtower detection worker
- Detection tiers
- Incoming notifications
- Scout missions and reports
- Neutral settlement economy policy
- Neutral defensive construction and recruitment
- Admin inspection for AI decisions

Exit gate:

- Fast and slow operations produce understandable differences in warning time.
- Neutral settlements become stronger without launching hostile actions.

## Milestone 10: validation instrumentation and UX pass

Target: week 11

Deliver:

- Telemetry events and dashboards
- Contributor and leader funnels
- Scheduled-action health view
- State-integrity checks
- Narrow-screen usability pass
- Accessibility basics
- Error and stale-state flows
- Tester instructions and surveys

Exit gate:

- Every success threshold in `VALIDATION_PLAN.md` can be measured.
- An administrator can diagnose a stuck action without SQL access.

## Milestone 11: stabilization, deployment, and private test

Target: week 12

Deploy only after the local operation loop is stable enough for invited testers.

Deployment deliverables:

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

- No critical integrity defect remains.
- Operation comprehension thresholds are measured.
- A clear proceed, revise, or stop decision is documented.

## Critical path

The critical dependency chain is:

1. Authoritative persistence
2. Durable scheduled actions
3. Cohort ownership, food sources, and provisions
4. Operation locking
5. Idempotent combat
6. Transactional conquest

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

1. Resource market
2. Troop market
3. Full squad permissions
4. Alliances and private diplomacy
5. Cohesion bonus
6. World-domination victory
7. Co-management and fair-play enforcement
8. Public onboarding
9. Multiple civilizations
10. Monetization

Do not begin post-slice systems until the validation report supports continuing.
