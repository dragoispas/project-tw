# UX Flows for the Private Vertical Slice

## UX objective

The interface must make coordinated operations easier than external spreadsheets and timestamp tools.

The most important interaction is:

> Understand an operation, contribute troops confidently, and understand its result.

## Design principles

1. Always show authoritative server time and minute-level arrival.
2. Separate ownership, home settlement, and current station clearly.
3. Show commitments and irreversible consequences before confirmation.
4. Prefer timelines over raw timestamp lists.
5. Explain deterministic outcomes with visible inputs.
6. Keep economic management usable without constant page switching.
7. Use responsive layouts without reducing desktop information density.

## Information architecture

Primary navigation:

- World
- Settlement
- Military
- Operations
- Reports
- Squad
- Account

Administrator-only navigation:

- Admin world
- Players
- Scheduled actions
- Audit log

Persistent shell:

- Current world and accelerated-speed indicator
- Authoritative server clock
- Selected settlement
- Resource totals and capacities
- Food balance, granary capacity, and time-to-starvation preview
- Construction and recruitment status
- Incoming-detection indicator
- Notification center

## Sign-in and world entry

Flow:

1. User authenticates with the managed provider.
2. Server checks private-world invitation.
3. User accepts world rules and test-data notice.
4. Server creates the player and starting settlement.
5. User enters the settlement overview.

States:

- Not invited
- Invitation expired
- World paused
- World reset pending
- Existing eliminated player

The private slice does not include public registration or account co-management.

## Settlement overview

Purpose:

- Answer “What is happening here?” in one view.

Sections:

- Settlement name, coordinates, owner, and terrain
- Resources with capacity and per-hour production
- Food balance: production, upkeep, stored food, and time until starvation
- Granary and warehouse capacity
- Worker assignment controls
- Buildings and structural health
- Construction and repair queue
- Military queues
- Local garrison
- Foreign support
- Outgoing and incoming movements
- Gold reserve: mined and unmined

Key interactions:

- Assign workers
- Start building upgrade
- Start repair
- Recruit troop cohort
- Open relocation/support composer
- Open operation composer

Resource displays show both current stored amount and projected time to capacity.

## Worker allocation

Desktop interaction:

- One row per resource
- One construction-assignment row
- Assigned workers
- Current output per worker
- Building efficiency multiplier
- Output per hour
- Terrain multiplier
- Increment, decrement, and direct numeric entry

Confirmation summary:

- Previous allocation
- New output rates
- Construction progress rate and projected completion
- Unassigned workers
- Food upkeep remains unchanged because reassignment does not create workers

The server returns the materialized resource balances and accepted allocation.

Workers are added on every Headquarters or Town Hall tier upgrade rather than through a repeated recruit-worker action. When a tier completes, the notification shows the worker grant, new worker count, and updated food upkeep.

## Building and repair

Building card shows:

- Built or unbuilt state
- Current level
- Structural hit points
- Functional or ruined state
- Next-level effects
- Upfront resource cost
- Required and completed worker-hours
- Assigned construction workers
- Projected duration at the current worker allocation
- Food upkeep and lost production from assigned construction workers

Construction controls:

- Increase or decrease assigned construction workers
- Set assigned workers to zero to pause
- Resume a paused project by assigning workers
- Cancel with a preview of the configured partial resource refund

All buildings enabled for the world appear from settlement creation. Unbuilt buildings show their construction requirements rather than an unlock requirement.

Ruined buildings:

- Remain visible at their existing level
- Display zero structural hit points
- Replace upgrade action with reconstruction
- Explain which functions are disabled

The headquarters always exposes emergency repair.

## Recruitment

One panel per military building:

- Available troop types
- Current building level and recruitment-speed benefit
- Unit statistics
- Costs
- Food upkeep
- Training time
- Queue

The quantity input immediately previews:

- Total cost
- Added food upkeep
- Updated net food balance and time-to-starvation estimate
- Completion estimate
- First and last completion time

Server rejection preserves the requested quantity and explains which constraint changed.

## World map

The first implementation can use a virtualized DOM or SVG coordinate map.

Map elements:

- Player settlement
- Squad settlement
- Neutral settlement
- Foreign settlement
- Selected settlement
- Visible movements
- Watchtower detection radius when requested

Filters:

- Ownership
- Squad
- Neutral
- Incoming
- Outgoing
- Operation target

Settlement popover:

- Name and coordinates
- Owner or neutral status
- Squad
- Development estimate
- Distance and travel previews by selected troop composition
- Scout, support, operation, and open-detail actions as permitted

Exact hostile composition is never exposed through the map.

## Military center

Sections:

- Troops by current station
- Troops by home settlement
- Travelling cohorts
- Supporting cohorts
- Food-upkeep obligations
- Provisioned movements and remaining supply duration
- Incoming detections

Every cohort row shows:

- Unit type and quantity
- Owner
- Home
- Current station or movement
- Lock reason
- Expected availability

## Relocation flow

1. Select owned destination.
2. Select cohorts from current station.
3. Show travel time, arrival minute, and recommended journey provisions.
4. Let the player choose food provisions within the configured cap.
5. Show how long the selected provisions last and whether starvation will begin during travel.
6. Confirm permanent home transfer.

Confirmation warning:

> The troops eat carried provisions while travelling. On arrival, they begin normal food upkeep at the destination, and unused provisions enter the destination granary.

If destination or supply state changes before submission, the server rejects and the client refreshes the provision and arrival preview.

## Support flow

1. Select a player settlement.
2. Select cohorts.
3. Allocate sender-provided supply.
4. Show travel time, arrival, selected supply duration, and expected host food upkeep after the sender supply runs out.
5. Send support request.

Receiver view:

- Proposed troops and owner
- Sender-allocated supply and how long it lasts
- Expected arrival
- Expected food upkeep after sender supply is exhausted
- Accept or deny action

Host settlement view:

- Exact foreign support by owner
- Dismiss action
- Current support food burden and remaining sender-provided supply
- No redirect or operation-commit action

Owner view:

- Recall
- Redirect
- Explicitly commit to an operation

Outgoing support from a host settlement requires a provision prompt. The host must approve any withdrawal from the host granary.

## Operation center

Views:

- Drafts I lead
- Requests awaiting my response
- Operations I joined
- Launched operations
- Resolved operations

Operation card:

- Objective
- Target
- Leader
- Beneficiary when relevant
- Proposed arrival minute
- Commitment deadline
- My contribution
- Aggregate friendly contribution according to permissions
- Status and next action

## Create-operation flow

### Step 1: Objective

Choose:

- Raid
- Siege
- Conquest

Contextual requirements are shown immediately.

### Step 2: Target

Choose from map or coordinates.

Show:

- Distance
- Known watchtower information
- Last scouting information and timestamp
- Ownership

### Step 3: Schedule

Leader chooses desired arrival minute.

UI displays:

- Earliest arrival from leader’s selected station
- Slowest selected unit
- World-speed context

### Step 4: Objective details

- Raid resource priority
- Catapult target
- Conquest beneficiary
- Noble requirement

### Step 5: Invite

Select squad members or invite the entire squad.

### Step 6: Review

Display immutable-on-launch fields and explain delegated command.

## Contribute-to-operation flow

1. Open request.
2. Review target, objective, leader, beneficiary, and schedule.
3. Select station.
4. Select exact cohorts.
5. Allocate provisions for the contingent.
6. Preview whether the contribution can meet arrival and whether its food supply covers the expedition.
7. If late, display earliest arrival and create a delay request.
8. Confirm commitment.

Before launch:

- Contributor can modify or withdraw.

After launch:

- Contribution is locked.
- Only leader can recall the operation.
- Timeline shows scheduled departure and arrival.

## Operation timeline

Every operation uses a chronological timeline:

- Draft created
- Invitations sent
- Contribution added or changed
- Delay requested
- Arrival changed
- Operation launched
- Each contingent departed
- Watchtower detection events visible to authorized viewers
- Operation recalled or resolved
- Reports issued
- Survivors returned

The timeline is the source of truth for “what happened?”

## Launch confirmation

The leader sees:

- All committed contingents
- Missing or invalid commitments
- Final target and arrival
- Departure schedule
- Per-contingent provision status and starvation warnings
- Conquest noble and beneficiary
- Catapult target
- Estimated friendly strength without promising the outcome

Launch requires an explicit irreversible-action confirmation.

## Incoming detection

Notification tiers:

1. Incoming movement detected: target and arrival
2. Origin and approximate size
3. Approximate classes and siege
4. Scout-derived details

The incoming panel distinguishes:

- Confirmed facts
- Estimates
- Unknown fields

No seconds or milliseconds appear.

## Battle report

Summary:

- Objective and result
- Settlement ownership before and after
- Siege damage
- Winner
- Raid loot or conquest outcome

Personal section:

- Exact committed troops
- Exact casualties
- Exact survivors
- Exact personal loot

Friendly aggregate:

- Starting force by class
- Casualties by class
- Survivors by class

Enemy section:

- Only fields permitted by intelligence
- Unknown values remain explicitly unknown

Explanation:

- Counter bonuses that materially affected the result
- Wall bonus before and after rams
- Why conquest did or did not meet occupation power
- Mutual-destruction defensive rule when applicable

## Squad

Private-slice features:

- Create squad
- Invite player
- Accept or reject invitation
- Commander transfers command
- Remove member
- Roster
- Basic chat
- Operation request feed

Postponed UI:

- Alliances
- Diplomacy
- Roles beyond commander/member
- Rewards
- Cohesion bonus

## Notifications

Notification categories:

- Queue completed
- Workers granted
- Food deficit or starvation warning
- Support request
- Operation request
- Operation launched
- Contribution departed
- Incoming detected
- Battle resolved
- Support arrived or dismissed
- Relocation rerouted or lost
- Settlement conquered
- Admin world message

Notifications deep-link to the relevant entity.

## Admin flows

### World

- Inspect configuration
- Pause command acceptance
- Reset world
- View action lag

### Player inspection

- Settlements
- Resources
- Food balance and starvation state
- Granary and warehouse capacities
- Troops
- Movements
- Operations
- Recent errors

### Test grants

- Select player or settlement
- Choose resource or troop grant
- Enter reason
- Preview mutation
- Confirm

### Scheduled-action recovery

- Filter pending, overdue, failed, and claimed
- Inspect payload and attempts
- Retry
- Cancel
- Force resolve

Every action requires a reason and shows its audit identifier.

## Responsive behavior

Desktop:

- Persistent left navigation
- Main content plus contextual right panel
- Dense timelines and data grids

Narrow screens:

- Bottom or drawer navigation
- One primary panel at a time
- Sticky settlement/resource summary
- Full-screen operation steps
- Horizontally scrollable reports only as a last resort

The slice does not require a fully mobile-optimized map editor, but all essential actions remain reachable.

## Accessibility

- Keyboard-accessible navigation and forms
- Visible focus states
- Semantic buttons and headings
- Text labels in addition to color
- No time-critical interaction requiring pointer precision
- Reduced-motion preference respected
- Report and timeline content readable by assistive technology

## Error and stale-state handling

Every command can fail because authoritative state changed.

Client behavior:

1. Preserve user input.
2. Explain the rejected invariant.
3. Refetch affected entities.
4. Highlight changed values.
5. Offer a corrected retry when safe.

Never apply an optimistic update to ownership, combat, loot, provision reservation, support acceptance, or operation launch.

## UX acceptance criteria

- A first-time tester can create an operation in under five minutes.
- A requested contributor can identify target, objective, beneficiary, arrival, and lock consequence without opening another page.
- No military flow exposes seconds or milliseconds.
- A tester can distinguish relocation from support before confirmation.
- A battle participant can explain personal losses and the primary counter interaction.
- A player can identify why a conquest failed despite winning combat.
- Administrators can diagnose one stuck action without database access.
