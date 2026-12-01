# Technical Architecture

## Architectural goal

Deliver a durable, authoritative private multiplayer slice quickly without prematurely introducing distributed-system complexity.

The initial system is a TypeScript modular monolith with three deployable processes:

1. Static React client
2. HTTP/WebSocket game server
3. Scheduled-action worker

The server and worker share domain modules and a PostgreSQL database. Redis is not required for one server instance.

## Recommended stack

### Repository

- npm workspaces
- TypeScript in strict mode
- Shared formatting, linting, and test configuration

Suggested layout:

```text
apps/
  web/
  server/
  worker/
packages/
  contracts/
  domain/
  game-config/
  db/
  test-support/
```

### Client

- React
- Vite
- TanStack Router
- TanStack Query
- Zustand for local interaction state only
- Zod-validated API and event contracts
- CSS modules or a small token-based styling layer
- Canvas/WebGL map rendering deferred unless DOM/SVG performance proves insufficient

### Server

- Node.js
- Fastify
- Socket.IO for authenticated reconnecting real-time channels
- Zod request validation
- PostgreSQL
- Drizzle ORM plus explicit SQL for locking and worker claims
- Managed authentication provider verified through signed tokens and provider JWKS

### Testing

- Vitest for unit and integration tests
- Testcontainers or an isolated PostgreSQL test database for transactional tests
- Playwright for core end-to-end flows

## Deployment

Deploy early in one region:

- Static web application host
- One game-server process
- One worker process
- Managed PostgreSQL
- Managed authentication
- Central structured-log destination

Required environments:

- Local
- Shared development
- Private test

Production-grade multi-region deployment is explicitly deferred.

## Trust boundaries

The browser is untrusted.

The client can request actions but cannot decide:

- Resource production
- Affordability
- Food upkeep, granary capacity, and provision availability
- Unit ownership
- Travel duration
- Arrival time
- Detection
- Combat result
- Loot
- Conquest
- Permissions

Every command is authenticated, authorized, validated against current database state, and applied transactionally.

## Server module boundaries

### Identity

- Managed-auth token verification
- Internal user mapping
- Private-world invitation
- Administrative role

### Worlds

- World lifecycle
- Versioned world configuration
- World clock and speed
- Spawn generation
- Neutral settlement generation

### Players and squads

- World participation
- Player elimination
- Squad membership
- Squad invitations
- Squad chat authorization

### Settlements

- Ownership
- Coordinates
- Buildings and structural hit points
- Resource balances
- Granary and warehouse capacity
- Food upkeep state
- Worker assignments
- Gold reserve

### Queues

- Worker-hour construction, pause, resume, cancellation, and refund
- Repair
- Worker grants
- Unit recruitment

### Troops

- Cohorts
- Ownership
- Home settlement
- Current station
- Food-upkeep source
- Movement and operation locks

### Movements

- Travel calculation
- Relocation
- Support
- Return
- Scouting
- Arrival processing
- Recall and rerouting
- Expedition provisions and starvation

### Operations

- Drafts
- Invitations
- Contributions
- Launch
- Recall
- Resolution orchestration
- Per-contingent provision validation

### Combat

- Siege
- Aggregate rounds
- Casualty distribution
- Raid
- Occupation power
- Conquest
- Reports

Combat is a pure deterministic domain function given an immutable input snapshot and config version.

### Detection

- Watchtower ranges
- Movement visibility
- Tier upgrades
- Squad sharing

### Neutral AI

- Economic decisions
- Defensive construction
- Defensive recruitment
- Worker allocation

### Administration

- World reset and pause
- Inspection
- Test grants
- Scheduled-action recovery
- Audit log

## Database conventions

- UUID primary keys
- UTC `timestamptz`
- Integer or bigint resource amounts; no floating-point currency
- Fixed-point integers for percentages and multipliers
- Optimistic version column on frequently mutated aggregates
- Foreign keys for ownership and world isolation
- Check constraints for nonnegative balances and valid state combinations
- Unique idempotency keys for commands and scheduled effects

Every world-owned table includes `world_id`. Authorization queries always scope by world.

## Core data model

Principal tables:

- `users`
- `worlds`
- `world_invitations`
- `world_players`
- `squads`
- `squad_members`
- `settlements`
- `settlement_resources`
- `settlement_gold_reserves`
- `buildings`
- `worker_assignments`
- `worker_grant_events`
- `construction_queue_entries`
- `recruitment_queue_entries`
- `troop_cohorts`
- `support_requests`
- `movements`
- `movement_cohorts`
- `movement_provisions`
- `operations`
- `operation_invitations`
- `operation_contributions`
- `scheduled_actions`
- `watchtower_detections`
- `battle_reports`
- `report_participants`
- `starvation_events`
- `outbox_events`
- `admin_audit_log`
- `telemetry_events`

Chat can use:

- `squad_messages`

or a managed chat service if implementation time becomes a risk. Game permissions remain authoritative in the server.

## Aggregate locking

Critical commands lock the smallest required aggregate:

- Resource spend: settlement economy row
- Construction mutation: settlement economy, construction entry, and affected worker assignments
- Recruitment: settlement economy and target queue
- Troop movement: selected troop cohorts, supplying granary, and movement provision rows
- Operation launch: operation plus all contributed cohorts
- Combat: target settlement, operation, involved cohorts, and resource rows
- Conquest: target settlement, old owner, beneficiary, nobles, affected cohorts, and food-source rows

Use `SELECT ... FOR UPDATE` and a consistent lock order. Retry deadlocks and serialization failures with bounded backoff.

## Resource accrual

Do not schedule per-settlement production jobs.

Materialize timestamp-based production:

- Before an economy mutation
- Before an economy response that requires current exact balances
- During neutral-AI decisions
- During raid or conquest

The accrual function is deterministic and accepts a server timestamp and world config. Food upkeep and starvation materialization use the same timestamp discipline and must be idempotent under retry.

## Construction progress

Construction does not use one progress job per worker or periodic progress ticks.

Each construction entry stores:

- Required worker-hours
- Completed worker-hours
- Assigned worker count
- Last progress timestamp
- Upfront resource cost
- State and active completion-action reference

Before pausing, resuming, cancelling, changing workers, or completing construction, the server materializes worker-hours since the last progress timestamp. It then updates or cancels the durable completion action according to the new worker allocation.

## Scheduled-action worker

The worker polls due actions in small batches:

```sql
SELECT id
FROM scheduled_actions
WHERE state = 'pending'
  AND execute_at <= now()
ORDER BY execute_at, id
FOR UPDATE SKIP LOCKED
LIMIT $batch_size;
```

Claimed rows receive a lease. Each handler:

1. Opens a transaction.
2. Locks the action.
3. Exits if completed or cancelled.
4. Locks domain rows in documented order.
5. Applies an idempotent transition.
6. Writes outbox and telemetry events.
7. Marks the action completed.
8. Commits.

Worker handlers:

- Building completion, including configured worker grants
- Repair completion
- Recruitment completion
- Movement departure
- Movement arrival
- Operation resolution
- Neutral-AI decision
- World lifecycle transitions

## One-minute military ticks

Movement arrival timestamps are normalized when commands are accepted.

The worker may execute a tick a few seconds late under load, but:

- It resolves the authoritative intended tick.
- Results do not depend on actual worker wake-up milliseconds.
- Events are ordered by intended tick and deterministic tie-breaker.
- UI displays intended tick, not worker execution time.

## Transactional outbox

Database mutations and real-time notifications cannot be committed independently.

Every domain transaction writes `outbox_events`. A publisher:

1. Claims unpublished events.
2. Emits Socket.IO events to authorized rooms.
3. Marks events published.

Duplicate delivery is allowed. Client handlers use event IDs and refetch authoritative state when necessary.

## API style

Use REST-like command and query endpoints:

- `GET /worlds/:worldId/state`
- `GET /settlements/:id`
- `POST /settlements/:id/build`
- `POST /settlements/:id/workers/assign`
- `POST /settlements/:id/troops/recruit`
- `POST /movements/relocate`
- `POST /movements/support`
- `POST /operations`
- `POST /operations/:id/contributions`
- `POST /operations/:id/launch`
- `POST /operations/:id/recall`
- `GET /reports/:id`

Commands accept a client-generated idempotency key.

Use WebSockets for invalidation and notifications, not as the only command channel.

## Real-time authorization

Socket rooms:

- User room
- World room for public world events
- Player room
- Squad room
- Settlement visibility room only when necessary

The server calculates room membership. Clients cannot subscribe to arbitrary player, squad, movement, or settlement channels.

## Configuration

The server holds the default world settings and validates them. An administrator chooses the settings for a new world and launches it. Launch writes those settings onto the world row. After launch, the running world reads its settings from that row.

World settings include the starting buildings, starting resources, starting villagers, production rates, food upkeep, production speed, construction speed, and, later, the troop movement speed multiplier. Building costs belong in that same snapshot.

Level effects are shared constants, identical in every world. One server module lists a multiplier for each level of each building: output per villager for the production buildings, and storage growth for the granary and warehouse. The database stores only the current level.

The database also holds the live game data: ownership, stored resources, villager assignments, building levels, construction progress, and everything else that changes through play.

A running world's settings stay as launched. Changing them is an explicit administrator action. Test speed for a season that has already started is that kind of action. A normal balance change is a new world.

Combat reports store the config version used.

Accelerated test speed changes for actions already in progress are applied by launching or resetting a world, not by rewriting those actions in place.

## Minimal administration

Admin pages call ordinary authenticated server commands with elevated authorization.

Required capabilities:

- Create and launch a world from chosen settings
- List players and settlements
- Inspect queues, movements, operations, and scheduled actions
- View recent errors and audit records
- Grant test resources or cohorts
- Pause world command acceptance
- Retry, cancel, or force-resolve one action
- Reset the private world

Every mutation records actor, reason, before/after summary, and correlation ID.

## Observability

Structured log fields:

- Timestamp
- Level
- Service
- Environment
- Correlation ID
- User ID
- World ID
- Entity type and ID
- Action kind
- Scheduled-action ID
- Duration
- Outcome

Metrics:

- API latency and error rate
- WebSocket connection count
- Due-action lag
- Action retries and failures
- Transaction retries
- Operation launch and resolution counts
- Combat-resolution duration
- Outbox backlog

## Security baseline

- Managed-auth token verification on every request
- CSRF-safe authentication pattern
- Strict CORS allowlist
- Rate limits on commands and chat
- Request-body size limits
- Server-calculated permissions
- Parameterized SQL
- Secret management through the host
- No administrative mutation without an audit reason
- No sensitive fields in logs

## Backups and recovery

- Managed PostgreSQL automated backups
- Point-in-time recovery if available
- Pre-reset snapshot for private tests
- Documented world-reset command
- Restore rehearsal before inviting the full test group

## Test strategy

### Unit

- Production accrual
- Construction worker-hour accrual and completion-time calculation
- Travel and tick normalization
- Counter and armor calculations
- Casualty ownership allocation
- Loot distribution
- Occupation power
- Cohesion and config formulas used later

### Transactional integration

- Double-submit idempotency
- Worker retry after process termination
- Construction worker reallocation, pause/resume, cancellation refund, and completion rescheduling
- Simultaneous provision reservations
- Operation launch with stale cohorts
- Conquest and incoming movement handling
- Total-gold conservation
- Final-settlement elimination
- Food-upkeep materialization and starvation priority
- Default-starvation behavior without custom policy state
- Movement provision reservation, recall refund, and under-supply starvation
- Support request acceptance, dismissal, and host-approved provision withdrawal

### End to end

- Sign in and enter world
- Build and recruit
- Create and join operation
- Resolve raid
- Resolve conquest
- Recall launched operation
- Receive detection and reports
- Admin grants and stuck-action recovery

## Scaling path

Do not implement this for the private slice, but preserve the path:

1. Add Redis for Socket.IO fan-out and ephemeral caching.
2. Run multiple stateless API instances.
3. Run multiple worker instances using the existing database claim pattern.
4. Partition high-volume data by world if necessary.
5. Move chat or analytics to separate services only after measured need.

The authoritative game state remains in PostgreSQL.
