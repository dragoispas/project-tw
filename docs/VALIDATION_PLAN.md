# Private Slice Validation Plan

## Primary question

Is coordinating an operation understandable and fun without requiring precision timing or external planning tools?

## Secondary questions

- Does delegated command feel safe enough for players to contribute meaningful troops?
- Can players distinguish relocation, support, and operation commitment?
- Are deterministic combat results understandable?
- Does worker allocation, food upkeep, and expedition supply create preparation choices without excessive micromanagement?
- Are raids rewarding enough to motivate operations before conquest?
- Does finite gold make conquest feel consequential?

Retention, monetization, alliance metagame, and multiple civilizations are not primary slice decisions.

## Test population

- 10–30 invited testers
- Mix of experienced browser-strategy players and newcomers
- At least one squad with experienced players
- At least one squad with mostly new players
- One accelerated world
- Suggested active test duration: 7–14 days

Do not rely only on highly experienced Tribal Wars players; they may understand conventions that new players do not.

## Success thresholds

### Operation comprehension

- 80% of active testers create or join an operation without facilitator intervention.
- 85% correctly identify target, objective, arrival minute, leader, and lock consequence before contributing.
- Median time from opening a request to valid commitment is under three minutes.
- Fewer than 10% of failed commitments result from misunderstanding relocation, station, provisions, support supply, or timing.

### Participation

- 60% of active testers participate in at least two operations.
- At least half of launched operations contain troops from two or more players.
- At least one operation contains three or more origins.
- Withdrawal before launch occurs sometimes; contributor abandonment after launch is impossible.

### Resolution clarity

- 75% of participants can explain the primary reason their side won or lost.
- 90% can identify their own starting troops, losses, survivors, and loot.
- Fewer than 15% describe the result as arbitrary after reading the report.

### Timing goal

- No tester reports needing second- or millisecond timing.
- No military interface displays sub-minute arrival precision.
- Server logs show no duplicate operation resolution.

### Reliability

- Zero lost launched commitments.
- Zero duplicated combat, loot, or conquest effects.
- Zero negative resource balances.
- Total gold conservation holds after every audited action.
- 99% of scheduled actions resolve within two military ticks of intended execution.

## Telemetry principles

- Collect only product and reliability events needed for the test.
- Use internal IDs, not email addresses, in analytics.
- Do not record squad-chat content in product analytics.
- Administrative access to raw events is limited and logged.
- Tell testers that gameplay actions are instrumented.

## Core telemetry events

Every event includes:

- `eventId`
- `occurredAt`
- `worldId`
- `userId`
- `playerId`
- `sessionId`
- `configVersion`
- `clientVersion` when client-originated
- `correlationId`

### Economy

- `workers_granted`
- `workers_reassigned`
- `building_queued`
- `construction_workers_changed`
- `construction_paused`
- `construction_resumed`
- `construction_cancelled`
- `building_completed`
- `repair_queued`
- `recruitment_queued`
- `recruitment_completed`
- `food_deficit_warning`
- `starvation_started`
- `starvation_resolved`
- `warehouse_capped`
- `granary_capped`

Useful properties:

- Settlement ID
- Building or unit type
- Quantity
- Duration
- Resource costs
- Required and completed worker-hours
- Assigned construction workers
- Cancellation refund
- Food upkeep before and after
- Net food balance and time-to-starvation preview

### Movement

- `movement_created`
- `movement_departed`
- `movement_detected`
- `movement_recalled`
- `movement_arrived`
- `movement_rerouted`
- `movement_units_lost`

Useful properties:

- Movement kind
- Distance
- Duration
- Slowest unit
- Provision amount
- Provision duration
- Starvation risk
- Detection tier
- Reroute reason

### Operations

- `operation_draft_created`
- `operation_invitation_sent`
- `operation_request_opened`
- `operation_contribution_submitted`
- `operation_contribution_changed`
- `operation_contribution_withdrawn`
- `operation_delay_requested`
- `operation_arrival_changed`
- `operation_launch_attempted`
- `operation_launched`
- `operation_recalled`
- `operation_resolution_started`
- `operation_resolved`
- `operation_report_opened`

Useful properties:

- Objective
- Contributor count
- Origin count
- Time from invitation to contribution
- Time from draft to launch
- Validation failure reason
- Whether contributor required schedule delay
- Whether any contingent was under-supplied
- Outcome

### Combat

- `siege_resolved`
- `combat_resolved`
- `raid_resolved`
- `conquest_attempted`
- `conquest_resolved`
- `battle_explanation_expanded`

Useful properties:

- Unit-class composition
- Round count
- Counter contributions
- Casualties
- Wall before and after
- Loot capacity and amount
- Occupation power and resistance
- Success or failure reason

### Squads

- `squad_created`
- `squad_invitation_sent`
- `squad_invitation_accepted`
- `squad_member_removed`
- `squad_operation_feed_opened`

## Validation funnels

### Contributor funnel

1. Invitation delivered
2. Request opened
3. Station selected
4. Troops selected
5. Preview shown
6. Commitment accepted
7. Contingent launched
8. Report opened

Measure abandonment and validation errors at every step.

### Leader funnel

1. Draft created
2. Target selected
3. Schedule selected
4. Invitations sent
5. Contributions received
6. Review opened
7. Launch attempted
8. Launch accepted
9. Resolution completed
10. Report opened

### Conquest funnel

1. Noble building constructed
2. Gold fully mined
3. Noble trained
4. Conquest operation drafted
5. Noble committed
6. Battle won
7. Occupation threshold met
8. Ownership transferred

## Structured test scenarios

### Scenario 1: first economy loop

Tester must:

1. Reassign starting workers to resolve a resource bottleneck.
2. Assign every available worker to one resource building and confirm that no per-building worker cap prevents it.
3. Upgrade that resource building and verify that its output per worker increases.
4. Upgrade the Headquarters or Town Hall tier and observe the configured worker grant.
5. Reassign newly granted workers.
6. Construct a military building that was available from settlement creation.
7. Verify all MVP units associated with that building are available at level 1.
8. Recruit one troop cohort.
9. Upgrade the building and verify that recruitment becomes faster without changing MVP unit availability.

Observe:

- Resource comprehension
- Food upkeep and granary comprehension
- Time-to-starvation comprehension
- Construction worker allocation and pause/resume comprehension
- Queue clarity

### Scenario 2: relocation versus support

Tester must:

1. Permanently relocate troops between owned settlements.
2. Choose provisions for the relocation journey.
3. Send a support request to another player.
4. Explain when sender supply is used and when the host pays upkeep.
5. Redirect support from its current station with approved provisions.

Failure signal:

- Tester expects support to transfer ownership, skip host acceptance, or spend host food without approval.

### Scenario 3: first operation

Leader:

1. Creates a raid.
2. Picks a neutral target.
3. Chooses an arrival.
4. Invites two squad members.
5. Reviews and launches.

Contributors:

1. Inspect the request.
2. Select cohorts from different origins.
3. Allocate provisions.
4. Commit.
5. Explain who can recall after launch and when troops would starve.

### Scenario 4: watchtower

Send one fast and one siege-heavy operation through detection range.

Testers identify:

- Why warning times differ
- Which facts are known
- Which fields are estimates
- How the basic, improved, and advanced detection bands differ
- That upgrading the Watchtower expands all three bands

### Scenario 5: counter-based combat

Run two operations with contrasting compositions.

Testers predict and explain:

- Spearmen versus cavalry
- Light cavalry versus archers or siege
- Wall and ram effect

### Scenario 6: conquest

1. Mine enough gold.
2. Train one noble.
3. Launch conquest with contributors.
4. Resolve one failed occupation threshold.
5. Resolve one successful conquest.

Tester explains:

- Why winning combat was insufficient in the first attempt
- Where noble gold is held
- What happens on noble death

### Scenario 7: recovery

During a launched operation:

1. Restart the worker.
2. Restart the API.
3. Retry one claimed scheduled action.

Verify:

- No duplicated casualties
- No duplicated loot
- No missing commitments
- Correct report delivery

## Surveys

### Immediate operation survey

Use a five-point scale:

- I understood what I was committing.
- I trusted the leader’s available actions.
- The arrival timing was easy to understand.
- The result was explained clearly.
- I would join another operation.

Open questions:

- What was confusing?
- What information was missing?
- Did you use an external tool or chat? Why?
- What felt strategically interesting?

### End-of-test survey

- Most enjoyable system
- Most frustrating system
- Whether checking the game felt required too often
- Whether worker management became repetitive
- Whether combat felt predictable in a good or bad way
- Whether conquest felt achievable and consequential
- Whether the player would join another accelerated test

## Facilitator protocol

- Do not explain a flow until the tester has attempted it.
- Record where the tester first hesitates.
- Distinguish missing information from confusing presentation.
- Avoid teaching Tribal Wars terminology unless the UI uses it.
- Record external spreadsheets, timers, calculators, or chat coordination.
- Ask testers to explain reports in their own words.

## Technical dashboards

### Scheduled actions

- Oldest due action
- P50 and P95 action lag
- Retry count
- Failed count
- Resolution duration by kind

### State integrity

- Gold conservation delta
- Negative resource attempts
- Food-source double-accounting attempts
- Provision over-cap attempts
- Starvation resolution retries
- Cohorts with multiple locks
- Operations without exactly one completion state
- Reports missing participants

### Gameplay

- Active players per day
- Operations drafted, launched, recalled, and resolved
- Contributors per operation
- Time to first operation
- Raid and conquest success rates
- Unit composition distribution
- Neutral settlements conquered

## Review cadence

### Daily during active test

- Reliability failures
- Scheduled-action lag
- Blocking UX issues
- Economy or combat exploits

### Every three days

- Operation funnel
- Unit composition concentration
- Resource bottlenecks
- Qualitative feedback themes

### End of world

Classify each hypothesis:

- Supported
- Rejected
- Inconclusive

Every proposed design change must cite:

- Observed event data
- Tester feedback
- A reproducible scenario

## Stop conditions

Pause the test if:

- Combat or conquest resolves more than once.
- Gold conservation fails.
- Players can duplicate or lose locked troops.
- Administrative actions cannot recover the world safely.
- One balance exploit prevents meaningful operation testing.

Do not continue collecting gameplay feedback while state integrity is unreliable.

## Exit decision

Proceed to the closed-alpha milestone when:

- Primary operation thresholds are met.
- No critical state-integrity defect remains.
- At least two distinct army compositions are viable.
- Testers voluntarily initiate operations outside facilitator scenarios.

If operation comprehension fails, improve the operation UX before adding markets, alliances, or multiple civilizations.
