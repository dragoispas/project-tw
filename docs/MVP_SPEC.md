# Private Multiplayer Vertical Slice

## Purpose

Build a private, deployed multiplayer slice that answers one primary question:

> Is creating, joining, and resolving a coordinated operation understandable and fun without precision timing?

The slice is not the public MVP. It deliberately omits systems that do not directly validate settlement growth, troop preparation, coordinated operations, combat, raiding, and conquest.

## Test profile

- Solo-development target: 2–3 months
- Audience: 10–30 invited testers
- World count: one active private test world
- World pace: accelerated and configurable
- Client: desktop-first responsive browser UI
- Presentation: functional and visually consistent, with minimal custom art
- Authentication: managed identity provider
- Deployment: online from the first thin end-to-end milestone

## Product hypotheses

The slice tests whether:

1. A player can understand the operation workflow without external documentation.
2. Several players can contribute troops without timestamp coordination.
3. Delegating command feels trustworthy and consequential.
4. One-minute resolution removes latency and script advantages.
5. Deterministic counter-based combat produces understandable reports.
6. Worker allocation, food upkeep, granary storage, and expedition supply create meaningful preparation decisions.
7. Raiding and conquest provide reasons to coordinate repeatedly.

## Included systems

### Accounts and world entry

- Managed sign-in
- Invite-only access to the private world
- One player account per managed identity
- One starting settlement per player
- Server-selected spawn coordinates
- One or two neutral settlements generated per player according to world configuration
- No co-management in the private slice
- No inactivity conversion in the private slice

### Settlement economy

- Food, wood, stone, iron, and finite gold
- Food upkeep consumed by workers, troops, support, and other population
- Granary food storage and starvation warnings
- Expedition provisions for movements
- Recruitable generic workers
- Worker assignment across production buildings
- Passive timestamp-based production
- One granary for food
- One warehouse with separate caps for wood, stone, and iron
- Uncapped stored gold
- One settlement gold reserve equal to one noble cost
- No market or merchants in the private slice
- No civilization or technology choices

### Buildings

The slice supports:

- Headquarters
- Warehouse
- Granary
- Farm
- Lumber-production building
- Stone quarry
- Iron mine
- Gold mine
- Barracks
- Archery range
- Stable
- Siege workshop
- Wall
- Watchtower
- Noble building

The market is represented as a disabled future building and is not constructible in this slice.

### Troops

- Spearmen
- Swordsmen
- Archers
- Scouts
- Light cavalry
- Heavy cavalry
- Rams
- Catapults
- Nobles

Each unit has configurable attack, hit points, armor, movement speed, food upkeep, cost, training time, carrying capacity, and class bonuses.

### Squads

- Create a squad
- Invite and remove members
- One commander
- Squad roster and basic squad chat
- Squad-only operation invitations
- No alliances, diplomacy, cohesion bonus, squad rewards, or world victory

### Movement

- Coordinate-distance travel
- One-minute arrival resolution
- Current station and home settlement tracked separately
- Movement provisions and remaining supply tracked
- Permanent relocation between owned settlements
- Support requests to another player’s settlement
- Support recall and redirection
- Scout missions
- Operation movement
- Server-authoritative cancellation and arrival handling

### Operations

- Create a draft operation
- Choose raid, siege, or conquest objective
- Select target and intended arrival minute
- Declare conquest beneficiary when applicable
- Invite squad members
- Contributors pledge exact troop cohorts
- Contributors allocate provisions for their own contingents
- Contributors can withdraw before launch
- Leader can accept commitments and launch
- Troops become locked at launch
- Leader can recall before the combat-resolution tick
- Contingents depart separately and synchronize at the target
- Conquest operations contain exactly one noble

### Detection

- Every settlement has a watchtower
- Operations remain hidden until their route enters detection range
- Detection reveals information in configured tiers
- Squad detections can be shared
- No guaranteed sleep or conquest-warning window

### Combat

- Deterministic aggregate rounds by unit type
- Simultaneous damage within each round
- Visible class bonuses
- Scaling armor mitigation
- Siege phase before army combat
- Rams damage walls
- Catapults damage one declared building
- Defeated force is completely lost
- Defense wins mutual destruction
- Casualties by unit type are distributed proportionally across owners
- Participant reports reveal exact personal results, friendly aggregates, and intelligence-limited enemy details

### Raiding

- Food, wood, stone, iron, and gold can be looted
- Ordinary resources retain a configured recovery reserve
- Gold is fully lootable
- Loot is capped by surviving carrying capacity
- Multi-player loot is divided by each contributor’s surviving carrying capacity

### Conquest

- One noble per conquest operation
- Attackers must win
- Noble must survive
- Surviving occupation power must exceed settlement resistance
- Successful conquest transfers local civilians, buildings, resources, and remaining gold reserve
- Bound noble gold remains attached to the governing noble
- Failed or displaced noble gold becomes battle spoils
- Immediate reconquest is allowed
- Losing a final settlement eliminates the player from this test world

### Neutral settlements

- Produce resources
- Construct from a constrained building policy
- Recruit defensive troops
- Never attack, support, trade, form squads, or conquer

### Administration

Private administrators can:

- Create, open, pause, and reset the world
- Adjust world-speed settings before a reset
- Inspect players, settlements, movements, operations, and action logs
- Grant resources and troops for test setup
- Force-resolve or cancel a stuck scheduled action
- Disable a test account

All administrative mutations are logged.

## Explicitly excluded

- Full alliances and diplomacy
- World-domination victory
- Alliance cohesion bonuses and season rewards
- Resource and troop markets
- Merchants
- Multiple civilizations
- Technologies
- Monetization and premium currency
- Co-managers and sitter permissions
- Production-grade multi-account detection
- Public registration and onboarding campaign
- Vacation and inactivity conversion
- External gold pits
- Mobile-first layouts
- Horizontal server scaling and Redis

## Functional acceptance criteria

The slice is functionally complete when:

1. An invited tester can sign in and enter the private world.
2. A player can produce resources, recruit workers, assign workers, construct buildings, and recruit troops.
3. Resource state remains correct across logout and server restart.
4. A player can create a squad and invite another tester.
5. A squad member can create an operation and request troops.
6. Multiple origins can contribute and arrive in the same minute.
7. Contributors cannot modify launched commitments.
8. The leader can recall an operation before resolution.
9. Combat resolves exactly once despite retries or server restarts.
10. Every participant receives the correct report and ownership-proportional casualties.
11. A successful raid distributes loot correctly.
12. A successful conquest transfers settlement ownership and handles nobles and gold correctly.
13. Watchtower detection changes as an operation crosses detection range.
14. Support and relocation preserve food-source, provision, and ownership invariants.
15. Administrators can inspect and recover a stuck test world without direct database editing.

## Quality requirements

- The server is authoritative for every consequential action.
- Scheduled actions are durable and idempotent.
- All resource and ownership transfers use database transactions.
- Client-provided timestamps, combat results, resources, and travel durations are never trusted.
- Core pages remain usable at desktop and narrow mobile widths.
- Errors are observable with structured logs and correlation identifiers.
- Game rules and provisional balance values come from versioned configuration.

## Success criteria

The private test succeeds when:

- At least 80% of testers can create or join an operation without facilitator intervention.
- At least 60% of active testers participate in two or more operations.
- At least 75% of operation participants correctly explain why the reported winner won.
- No tester reports needing second- or millisecond timing.
- No operation resolves more than once or loses committed troops after a server restart.
- Qualitative feedback shows coordination is the primary source of tension rather than UI confusion.

Retention and monetization are observations, not pass/fail criteria for this slice.
