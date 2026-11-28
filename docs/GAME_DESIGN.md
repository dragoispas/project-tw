# Browser Strategy Game — Game Design Document

## Document status

This is the working source of truth for the game design.

- **Locked** means the concept has been accepted.
- **Open** means the design still needs a decision.
- Numerical balance values are not locked unless explicitly stated.

## Game vision

A season-persistent online strategy game built around settlement development, alliances, and territorial conquest. It preserves the social coordination and long-term planning of classic browser strategy games while removing precision-timing gameplay and replacing isolated attacks with collaborative military operations.

### Core design principles

1. Strategic planning should matter more than clicking at an exact moment.
2. Cooperation should be supported by game mechanics, not external scripts.
3. Players should be able to participate meaningfully without being online continuously.
4. Important military actions should involve clear commitments and consequences.
5. Rules and outcomes should be understandable from information available in the game.

## Delivery scope

This document describes the intended game, not a commitment to implement every system in the first test.

### Private vertical slice

The first 2–3 month private multiplayer slice targets 10–30 invited players in one accelerated world. It includes:

- One civilization
- Settlement economy, workers, food upkeep, storage, and buildings
- The shared base troop roster
- Basic squads and operation invitations
- Movement, support, relocation, scouting, and watchtower detection
- Deterministic combat, siege, raiding, and conquest
- Neutral settlements and minimal administration tools

It postpones:

- Full alliances, diplomacy, cohesion bonuses, season rewards, and world-domination victory
- Merchant-based trade delivery
- Multiple civilizations and technologies
- Monetization
- Co-management, production-grade anti-cheat, inactivity conversion, and public onboarding

### Later public MVP

The later public MVP adds the postponed social, account, lifecycle, onboarding, and monetization systems after the operation loop has been validated. Merchant travel can replace the MVP's instant trades after that loop is validated.

## Locked systems

### 1. Time resolution

- Military movements resolve in **one-minute server ticks**.
- Arrival times do not expose or use seconds or milliseconds.
- Attacks and defensive support arriving during the same minute participate in the same resolution.
- Latency, scripts, and precise clicking must not provide a military advantage.

### 2. Operations

Players launch **operations** rather than assembling millisecond-timed attack trains.

An operation has:

- One leader
- One declared target
- One declared objective
- One declared conquest beneficiary when conquest is intended
- A launch and arrival schedule
- Troops belonging to the leader and, optionally, contributing allies

#### Operation lifecycle

1. **Draft** — The leader chooses a target and objective and requests allied troops.
2. **Commitment** — Allies choose which troops to contribute. Commitments can be withdrawn during this phase.
3. **Launch** — Contributed troops become locked into the operation.
4. **Resolution** — The operation reaches the target and combat is resolved.
5. **Return** — Surviving troops return to their original owners unless the conquest rules require a unit to remain.

#### Delegated command

- Contributors retain ownership of their troops.
- Once the operation launches, contributors cannot recall committed troops.
- The operation leader receives command of those troops for that operation.
- The leader may issue only operation-related commands, such as launching, recalling the operation before combat when permitted, or returning a contingent.
- The operation leader can recall a launched operation at any time before its combat-resolution tick.
- Recalled troops turn around from their current position and travel back normally.
- The leader cannot transfer ownership, permanently retain allied troops, or redirect them to an unrelated objective.
- Surviving troops return to the station from which their contingent joined the operation unless another locked operation rule applies.
- Operation conditions are visible before an ally commits troops.
- The target and conquest beneficiary cannot change after launch.

### 3. Combat

- Combat does not require prolonged live participation.
- The server resolves combat authoritatively when the relevant one-minute tick is processed.
- Forces arriving in the same tick are considered together, so ordering within that minute provides no advantage.
- Troop ownership remains tracked throughout combat.
- Casualties follow transparent combat rules; an operation leader cannot choose to sacrifice a particular ally's contingent.

Exact numerical combat values, fortification durability, and scouting thresholds remain open balance settings. Unit roles, deterministic aggregate resolution, and proportional casualty ownership are locked.

### 4. Conquest

Conquest is resolved through one decisive operation rather than loyalty reduction or noble trains.

A settlement is captured only when all of these conditions are met:

1. The operation contains exactly one noble.
2. The attacking side wins the battle.
3. The noble survives.
4. The surviving force has enough occupation power to overcome the settlement's resistance.

#### Occupation power and resistance

- **Occupation power** comes from the weighted strength of surviving attackers.
- **Settlement resistance** represents how difficult the settlement is to control and may include population, development, fortifications, and other settlement modifiers.
- A narrow attacking victory can succeed as a raid but fail to capture the settlement.
- An undefended developed settlement still requires a meaningful occupying force.
- If attackers win without sufficient occupation power, the settlement is not captured and the noble returns.
- If the attacking side loses, the noble is lost.

#### Conquest ownership

- The intended beneficiary is declared before launch.
- Contributors can see the intended beneficiary before committing troops.
- A successful conquest transfers the settlement to that beneficiary.
- The noble must be associated with the intended beneficiary.

#### Noble creation

- Nobles are created through a specialized building that is unlocked from settlement creation but must be constructed.
- The Noble Building has 1 level.
- Creating a noble requires gold.
- Noble creation is the only game-system action that binds gold; market trades merely transfer gold between players.
- The finite world gold supply therefore constrains noble availability and territorial expansion.
- Gold remains bound to the noble for the noble's lifetime.
- A successful conquest assigns the noble to govern the captured settlement, keeping that gold bound.
- If an attacking noble dies, its bound gold becomes battle spoils owned by the defending settlement.
- If a governing noble is displaced by reconquest, its bound gold becomes battle spoils owned by the new conqueror.
- Noble gold is never permanently destroyed.
- This caps simultaneous noble-backed expansion without imposing a finite number of conquest attempts.
- The exact noble-building resource cost, worker-hours, building rules, and noble cost remain open.

#### Settlement ownership changes

- Civilians still inside the settlement, including civilians in its hiding place, remain with the settlement and serve the new owner.
- Troop and civilian relocations are committed when ordered and complete normally even if their origin settlement is captured.
- Deployed troops whose home settlement is captured are automatically rehomed to another settlement belonging to their owner.
- Rehomed troops continue their existing attack or support command.
- Rehomed troops add to the destination settlement's food requirement.
- Troops that cannot be rehomed because the owner has no remaining settlement are lost.
- If the captured settlement was the player's final settlement, that player is eliminated and their remaining troops and movements are removed.
- Foreign support defending the settlement is destroyed when conquest succeeds because the defending force cannot retreat.
- A captured settlement can be reconquered immediately through the normal noble, battle, and occupation-power rules.
- Relocations travelling toward a settlement that changes owner reroute across settlements owned by the relocating units' player.
- Relocating units reroute to another settlement owned by their player when possible.
- Relocating units for which no owned destination remains are lost.
- Incoming support travelling toward a settlement that changes owner turns around and returns to its home settlement.
- Incoming attacks continue and attack the settlement's new owner.

#### Conquest balancing

The following controls are accepted in principle, but their exact implementation and values remain open:

- Nobles are scarce and costly to replace.
- Finite gold and noble assignment are the primary expansion constraint; no additional settlement or command cap is currently required.
- Larger and more developed settlements have greater resistance.
- Newly captured settlements do not receive a production penalty.
- Regional-control statistics update immediately after conquest.
- Conquest should be consequential without requiring repeated precision-timed attacks.

### 5. World lifecycle

- The primary experience takes place in **seasonal worlds**.
- Each season begins with a fresh world and reset in-world progression.
- Account identity, history, achievements, and alliance records can persist between seasons.
- A season has a defined ending rather than continuing until only entrenched players remain.
- The target season length is approximately four to six months, but the exact duration remains open.

### 6. Season victory

- The season victory condition is world domination by an alliance.
- World domination means controlling more than 60% of all settlements in the world.
- All settlements count toward the fixed world denominator.
- An alliance, rather than an individual player or independent squad, is required to win.
- The alliance must maintain more than 60% control for a hold period configured by the world's settings.
- Falling to 60% or below resets the hold countdown.
- The active domination countdown is visible to the world.
- World-domination verification cannot begin until the world's new-player join window closes and its settlement denominator becomes fixed.
- Region ownership remains a statistic and does not determine victory.

### 7. World map

- The world uses a settlement coordinate map.
- The map is generated procedurally outward from its core as players join during the world's entry window.
- Every joining player receives one starting settlement.
- For each player who joins, the generator also creates one or two neutral settlements according to the world settings.
- After the join window closes, no additional player-spawn settlements are generated and the world's settlement count becomes fixed.
- Coordinates are grouped into visible, named regions.
- Regions provide strategic identity, local campaign boundaries, and territorial statistics.
- Movement occurs between settlements rather than through individually owned land tiles.
- Unclaimed neutral settlements produce, construct buildings, and recruit defensive troops over time.
- Neutral settlements do not trade, attack, support, form alliances, or conquer.
- The private slice uses a provisional generator: players are placed at random at least 8 apart, growing outward from the center, with exactly two neutrals that stay closer to their own player than to anyone else. Those numbers are not final.
- Exact generation shape, settlement density, region size, neutral ratio, and world population remain open. Do not retune them until the provisional map has been used.

#### Region statistics

- Every settlement contributes control value to its region.
- The game reports when an alliance owns more than 50% of a region's total settlement control value.
- Developed settlements may contribute more control value than undeveloped settlements.
- These statistics provide context and prestige but do not determine season victory.

### 8. Settlement civilizations

- Every settlement belongs to a specific native civilization.
- A settlement permanently retains its native civilization after conquest.
- Capturing settlements of other civilizations can therefore broaden an empire's strategic options.
- Civilizations share recognizable core economic and military roles.
- Each civilization has distinct presentation, bonuses, building variants, and several unique units or mechanics.
- Civilizations should be meaningfully asymmetric without requiring a completely separate game economy and unit roster for each one.
- Mixed-civilization armies can participate together in an operation.
- The private slice and first public MVP use one civilization; additional civilizations are post-MVP content.
- Each player chooses one primary civilization when joining a season.
- The player's starting settlement and any settlements they found inherit that primary civilization.
- Conquest is the way to acquire settlements belonging to other civilizations.

### 9. Settlement development

- Settlements do not have mutually exclusive specialization paths.
- Every settlement can eventually construct all buildings and recruit all units available to its native civilization.
- Civilization, geography, development state, and current military composition provide variation rather than a permanent economic or military role.
- Late-game management tools such as build templates or repeatable queues should be considered to prevent identical settlements from creating excessive micromanagement.
- Every settlement has an upgradeable Headquarters or Town Hall with 5 major tiers.
- Tier 1 is the base tier, and every upgrade through tiers 2–5 grants additional workers.
- Every building enabled for the world is unlocked for construction from settlement creation.
- MVP military buildings have 5 levels, make all associated MVP units available at level 1, and increase recruitment speed with every upgrade.
- Basic troop access does not require a separate technology system.
- Technologies may provide another progression layer later, but their design remains open.
- Advanced buildings and upgrades require greater resource investment and worker-hours, making them expensive opportunity costs during early settlement development.
- Economic and military branch choices are a backlogged post-MVP progression extension; the MVP uses worker grants without branch bonuses.
- Construction resources are paid upfront.
- Construction requires worker-hours and progresses according to:

  `construction duration = remaining worker-hours / assigned construction workers`

- Players can increase or decrease construction workers on each project at any time.
- Several construction projects can progress at the same time.
- Assigning zero workers pauses that project without losing progress.
- Construction workers consume food and produce no resources.
- Cancelling construction returns a configured portion of invested resources.
- Exact building lists, level caps, resource costs, worker-hours, cancellation refunds, and automation rules remain open.

### 10. Economy and population

Settlements use five stored resources:

- Food
- Wood
- Stone
- Iron
- Gold

Population is not limited by a hard capacity building. Players can overrecruit troops and accept population growth if they can afford the economic consequences.

Every population unit has an ongoing food requirement:

- Troops
- Villagers, including resource workers
- Merchants and other civilian specialists

Food therefore acts as the main soft population cap. A settlement remains stable only while food production and stored food can cover its population requirement.

Each resource should have a distinct economic purpose so that the five-resource economy produces meaningful decisions instead of interchangeable costs. The exact cost distribution remains open. A starting direction is:

- Food for recruitment, population growth, upkeep, and military provisions
- Wood for common construction, light units, and siege equipment
- Stone for headquarters, walls, and defensive structures
- Iron for armored and advanced military units
- Gold as the market currency and the resource bound into nobles

Food upkeep is part of the design. Recruitment costs limit short-term growth, while ongoing food requirements limit unsustainable armies and oversized civilian populations.

If a settlement's food production does not outpace its food requirement, it consumes stored food to cover the deficit. When stored food can no longer cover the deficit, troops and villagers starve gradually according to visible starvation rules.

Starvation should be slow enough to warn players and create recovery opportunities, but meaningful enough that permanently overrecruited settlements cannot ignore their food balance.

The first implementation uses one clear default starvation priority rather than custom per-settlement or per-expedition policies. Custom starvation policies can be added later if playtesting shows that players need that control.

Food-balance UI must clearly show net food change, stored food, time until starvation, and which population groups are currently at risk. Expedition UI must show how long the selected provisions will last before the player launches the movement.

Exact starvation order, warning thresholds, loss rates, default priority, and whether troops or civilians suffer first remain open balance settings.

#### Resource production

- Every settlement can produce food, wood, stone, and iron indefinitely.
- Food, wood, stone, iron, and gold each have an associated production building.
- Farm, lumber production building, stone quarry, and iron mine have 5 levels.
- The Gold Mine has 1 level and cannot be upgraded.
- Players assign generic workers to the resource buildings whose output they want to prioritize.
- Resource buildings do not cap the number of assigned workers.
- Every Farm, lumber production building, stone quarry, and iron mine level increases output per assigned worker.
- A starting production model is:

  `production = assigned workers × resource rate × building efficiency × terrain affinity`

- Workers increase the settlement's food requirement, creating a direct trade-off between economic production and population pressure.
- Workers are not manually recruited in the initial design.
- Headquarters, or the equivalent Town Hall building name chosen later, grants additional workers on every tier upgrade.
- Development-milestone worker grants may be added later, but are not part of the initial MVP scope.
- Granted workers are generic rather than tied permanently to one resource.
- Workers can be reassigned between production buildings. Whether reassignment is immediate or requires a short transition remains open.

#### Finite gold supply

- Every settlement contains a finite mineable gold reserve.
- Each settlement's total reserve is calibrated to the gold cost of creating exactly one noble.
- With no external gold sources, total initial world gold therefore equals the number of settlements multiplied by one noble cost.
- The gold mine and its assigned workers extract from that reserve until it is depleted.
- The Gold Mine has no worker-assignment cap; assigned workers determine extraction speed at a fixed per-worker rate.
- Unmined gold remains attached to the settlement and transfers with it after conquest.
- Gold-related terrain or civilization bonuses can change extraction speed but not the settlement's total reserve.
- Gold reserves do not regenerate during a season.
- External gold pits or deposits may be added to the world map in a future version, but are not part of the initial design.

Gold uses a fixed circulating-supply model:

- Player payments transfer existing gold rather than creating or destroying it.
- Gold used to create a noble remains bound to that noble rather than disappearing.
- When a noble dies or is displaced, its gold returns directly to player circulation as battle spoils.
- The world can publicly account for mined, unmined, player-held, and noble-bound gold.
- Exact reserve visibility and extraction rates remain open.

#### Settlement resource affinity

- Settlement terrain provides advantages to one or more resource types.
- Regions contain a balanced mixture of terrain affinities.
- Every settlement remains economically functional, but trading with settlements that produce another resource efficiently is advantageous.
- Resource production does not depend on separately owned external deposits in the initial design.
- Competition for resource advantages occurs primarily through trade, raiding, and settlement conquest.

#### Trade

- The market is a single-level building. It is already constructed when a settlement is created, and it cannot be upgraded.
- Food, wood, stone, iron, and ordinary troops can be traded from the start. Nobles cannot be traded.
- The public exchange uses gold on one side of every trade.
- Food, wood, stone, and iron can each be bought or sold for gold.
- The public exchange does not directly match one non-gold resource for another.
- In the MVP, a completed trade moves resources or troops directly between settlements. It does not use merchants, travel time, or carrying capacity.
- A later version can replace that instant transfer with physical merchants. In that version, merchants increase their home settlement's food requirement, travel takes time, and carrying capacity limits how much one merchant can move. Merchants are unavailable while travelling. A settlement does not need merchants merely to create or receive an offer. The party sending resources must have enough idle merchants, and merchant count determines transfer capacity.

#### Mercenary exchange

- Markets provide access to a public troop exchange.
- Troop prices are determined freely by player supply and demand, with no system minimum or maximum price.
- Sellers create public sell orders specifying unit variant, quantity, source settlement, and gold price per unit.
- Troops can be bought and sold only for gold on the public exchange.
- Buyers can purchase sell orders or place gold-backed buy orders.
- Compatible public orders match at the best available price and may be partially filled.
- Price and volume history are visible to players.
- There is no NPC-generated troop supply.
- Direct private troop sales are not part of the initial design.
- Nobles cannot be traded; ordinary infantry, cavalry, scouts, and siege units can be traded.
- Only idle troops at a seller-controlled settlement can be listed.
- Listed troops are locked and continue adding to the seller settlement's food requirement until payment arrives and the sale completes.
- Troop listings do not require the seller to own or commit any merchants.
- When an order matches, the buyer selects an owned destination for the purchased troops.
- The buyer must have enough idle merchants to carry the gold payment from the buyer's settlement to the seller's settlement.
- Both the buyer's gold and required merchants are committed when the trade begins, preventing either party from cancelling after shipment.
- When the payment arrives, ownership transfers, the troops stop counting against the seller's food requirement, and the purchased troops physically march to the buyer's selected settlement.
- Purchased troops begin adding to the buyer destination's food requirement when ownership transfers.
- Purchased troops retain their civilization and unit variant.
- The buyer's merchants return after delivering payment and remain unavailable until they complete the return journey.
- Unmatched market listings belonging to a settlement are cancelled when that settlement is captured.
- Incomplete matched trades involving the captured settlement are cancelled.
- Merchants return to their sender with their cargo when a trade is cancelled by conquest.
- Markets do not permanently consume gold through listing fees or transaction taxes.
- Self-trade prevention, linked-account abuse detection, anti-spam order controls, and edge cases involving goods already delivered remain open.
- A broader trade and transfer anti-grief system is intentionally backlogged. It must address unwanted shipments, storage blocking, abusive linked-account funneling, and market manipulation without prohibiting legitimate diplomacy, gifts, or coordinated economic strategy.

#### Civilian movement and shelter

- Workers and idle merchants are civilians.
- Players can move civilians between settlements they control.
- Civilian movements require travel time and can worsen the destination's food balance after arrival.
- Workers produce nothing while travelling, and travelling merchants are unavailable for trade.
- Every settlement has an inherent civilian hiding place rather than a separately constructed or upgraded building.
- Hiding-place capacity scales automatically with overall settlement development.
- Only civilians can use the hiding place; troops and siege units cannot enter it.
- Sheltered civilians do not participate in combat and are protected during ordinary attacks.
- Exact shelter capacity, civilian priority when capacity is exceeded, and the fate of sheltered civilians after conquest remain open.

#### Storage

- Each settlement has one upgradeable warehouse for wood, stone, and iron.
- Stored gold is uncapped. The finite limit is the unmined gold reserve, not warehouse space.
- Each settlement also has one upgradeable granary dedicated to food storage.
- Warehouse and Granary each have 10 levels, with every level increasing storage capacity.
- The granary creates a buffer for short periods where food consumption outpaces food production.
- Stored food can cover upkeep deficits, pay recruitment costs, and provision military movements.
- Food production stops or overflows are discarded when the granary reaches capacity.
- Wood, stone, and iron production stops or overflows are discarded when the warehouse reaches the relevant resource capacity.
- Exact warehouse capacity, granary capacity, scaling, and upgrade requirements remain open.

#### Raiding and loot

- A victorious raid can steal food, wood, stone, iron, and gold.
- Gold is fully lootable.
- Settlements retain a small development-scaled emergency reserve of food, wood, stone, and iron.
- Troops carry stolen resources using their unit carrying-capacity statistics.
- Total loot cannot exceed the surviving attacking force's carrying capacity.
- In a multi-player operation, loot is divided proportionally according to each contributor's surviving carrying capacity.
- Exact protected amounts, resource-selection priority, carrying values, and rounding rules remain open.

Exact production rates, terrain bonuses, Headquarters worker grants, and future development-milestone worker grants remain open.

### 11. Distance and movement

- Travel time is based on straight-line distance between settlement coordinates.
- Each unit type has a movement speed.
- A contingent moves at the speed of its slowest included unit.
- Different operation contingents travel from their own origin settlements rather than meeting at a physical rally point.
- Their departures are scheduled so that accepted contingents reach the target in the same one-minute resolution tick.
- A contingent that cannot reach the existing target time requires the operation leader to approve a delay before launch.
- Final arrival times are rounded to the game's one-minute tick resolution.
- Roads and player-controlled routes are not part of the initial movement model.

#### Night rest, provisions, and fatigue

- Military movements that cross night periods require marching troops to rest by default.
- Night rest is a movement and logistics rule rather than an invulnerability window; combat can still resolve at night if the movement plan accepts the required consequences.
- Launching an attack, operation, support redirection, relocation, or other expedition-style military movement prompts the player to allocate food provisions from the supplying granary.
- The UI shows the recommended provision amount for the expected expedition duration and how long the chosen supply will last.
- Recommended provisions are based on troop count, unit types, outbound travel time, return travel time where applicable, and any planned night rest.
- Provision food is committed when the movement launches and is not available for settlement use while the movement is active.
- Troops assigned to a provisioned military movement consume those provisions instead of continuous food upkeep from their home settlement while they are away.
- If provisions run out during travel, the affected troops begin starving according to the configured default expedition starvation priority.
- Return travel consumes the committed expedition provisions unless a movement type explicitly defines a different supply source.
- Unused provisions return to the relevant settlement granary when the expedition ends.
- Ordinary settlement upkeep resumes when the troops return, relocate, or become stationed again.
- Relocating troops add any unused provisions to the destination granary on arrival.
- Attacking players can intentionally under-supply a raid if they expect stolen food to feed the return trip, but food consumed on the return is not returned as loot.
- The operation leader can choose a night-rest policy before launch, ranging from full rest to forced marching.
- Less night rest reduces total travel time but applies fatigue to the affected troops.
- Fatigue reduces combat strength for the movement's resolution and should be visible in the launch preview before troops are committed.
- Fatigue should not create hidden randomness; it is a deterministic modifier derived from the chosen rest policy and travel schedule.
- Fatigue clears after the troops complete their return or spend enough time resting at a valid station.
- Exact provision capacity limits, food refunds or extra costs for recalled and delayed movements, whether provisions count against carrying capacity, rest schedules, fatigue curve, recovery timing, and whether different unit classes fatigue differently remain open balance settings.

### 12. Combat foundation

- Combat uses unit classes with clear strengths and counters.
- The shared base roster contains:
  - Infantry: spearmen, swordsmen, and archers
  - Cavalry: scouts, light cavalry, and heavy cavalry or knights
  - Siege: rams and catapults
- Every civilization retains access to the essential battlefield answers represented by the shared roster.
- Civilizations can replace selected base units with distinctive variants.
- Civilization-specific additions are limited to a small number of sidegrades rather than strictly stronger units stacked on top of the complete base roster.
- A variant can change costs, statistics, movement, food upkeep, or secondary bonuses while preserving counter-system readability.
- Mixed-civilization forces can be evaluated through the same shared counter system.
- Combat outcomes are deterministic.
- Results derive from army composition, unit statistics, fortifications, terrain, and other visible modifiers rather than a hidden luck roll.
- Better scouting improves prediction by revealing inputs; it does not alter the deterministic combat calculation.
- Units use broadly symmetric combat profiles: their base class strength and counters do not change substantially between attacking and defending.
- Defender advantages come primarily from fortifications, terrain, preparation, and support rather than units receiving unrelated defensive statistics.

#### Unit statistics

Every combat unit has these core statistics:

- Movement speed
- Hit points
- Armor
- Attack

Units also require strategic and economic attributes:

- Food upkeep
- Recruitment cost
- Recruitment time
- Carrying capacity for raids
- Unit class and counter bonuses
- Specialized values such as scout strength or fortification damage

Combat can present individual-unit statistics while resolving large groups as cohorts; the server does not need to track the hit points of every individual soldier.

#### Base unit roles

- **Spearmen** are inexpensive anti-cavalry infantry.
- **Swordsmen** are durable general-purpose frontline infantry.
- **Archers** provide strong damage from a vulnerable infantry body.
- **Scouts** are fast reconnaissance units with little direct combat value.
- **Light cavalry** are fast raiders and counters to exposed archers and scouts.
- **Heavy cavalry or knights** provide high general combat power at a high economic and food-upkeep cost, while remaining vulnerable to spearmen.
- **Rams** specialize in damaging walls and similar fortifications during the siege phase.
- **Catapults** specialize in damaging a declared settlement building during the siege phase.

#### Class counters

- Counters are represented as visible bonuses against named unit classes rather than hidden damage-type interactions.
- Class bonuses modify attack effectiveness before armor mitigation.
- Spearmen receive a strong bonus against light and heavy cavalry.
- Light cavalry receives bonuses against archers, scouts, and exposed siege.
- Heavy cavalry has high general combat power against infantry but is inefficient against spearmen.
- Archers pressure infantry but are vulnerable to cavalry.
- Swordsmen serve as durable general-purpose frontline troops rather than a narrow hard counter.
- Rams and catapults have little direct effectiveness against ordinary troops.
- Armor uses a scaling mitigation formula rather than flat damage subtraction, ensuring that low-attack units never become completely unable to inflict damage.
- Exact bonus percentages and the armor formula remain open balance decisions.

#### Military recruitment buildings

- The **barracks** recruits spearmen and swordsmen.
- The **archery range** recruits archers and related civilization variants.
- The **stable** recruits scouts, light cavalry, and heavy cavalry or knights.
- The **siege workshop** constructs rams and catapults.
- Each building has its own recruitment queue.
- Barracks, Archery Range, Stable, and Siege Workshop each have 5 levels.
- All associated MVP units are available at building level 1.
- Every building upgrade increases recruitment speed.
- All military recruitment buildings are unlocked for construction from settlement creation.
- Exact queue behavior and recruitment-speed bonuses remain open.

#### Troop stationing and redeployment

- Troops have an owner, a home settlement, and a current station.
- A troop's home settlement is normally the settlement where it was recruited.

##### Relocation

- Players can permanently relocate troops between settlements they control.
- A receiving settlement does not need free population capacity, but the incoming troops increase its food requirement.
- The relocating player chooses how much food to send with the troops for the journey.
- When relocation is ordered, the destination becomes the troops' committed home for relocation and destination-capture rules, but it does not pay ordinary food upkeep until arrival.
- The origin settlement stops paying ordinary upkeep when the troops leave and begin consuming carried provisions.
- The troops' current location remains at their origin or in transit until physical arrival.
- During travel, the relocating troops consume their carried provisions rather than drawing continuous upkeep from either settlement.
- After arrival, the receiving settlement also becomes their current station and normal food upkeep begins there.
- Any unused relocation provisions are added to the destination granary on arrival.
- Troops relocated from settlement A to settlement B can later be relocated from B to settlement C under the same rules.

##### Support

- Any player can request to send support to another settlement; an alliance relationship is not required.
- The receiving player sees the proposed support troops, sender-allocated supply, estimated arrival time, and expected food upkeep before accepting or denying the request.
- Support launches only after the receiving player accepts the request.
- Supporting troops are stationed at the receiving settlement without changing their home settlement.
- Sender-allocated supply feeds the support movement and can continue feeding the support after arrival until that supply is exhausted.
- After sender-allocated supply is exhausted, accepted support consumes food from the receiving settlement while it remains stationed there.
- Ownership and command remain with the sender.
- The receiving settlement benefits from the troops in defensive combat.
- The receiving player can dismiss support, causing it to leave, but cannot redirect or take ownership of it.
- The sender can recall supporting troops or redirect them directly from settlement B to another valid settlement C without first returning them to their home settlement A.
- Redirected troops use their current station as the movement origin and require provisions while in transit.
- The owner of supporting troops cannot spend the receiving player's food for an outgoing movement unless the receiving player explicitly approves the provision withdrawal.
- If the receiving player does not provide provisions for outgoing support, the troop owner must supply food separately, recall the troops, or leave them stationed.
- Once redirected support becomes stationed again, it resumes consuming food according to that station's accepted supply policy.
- Supporting troops defend the settlement where they are stationed regardless of the sender's external diplomatic relationships.
- A player cannot attack a settlement while their own support remains stationed there; that support must first be recalled or redirected.
- Stationed support can join an offensive operation only when its owner explicitly commits it.

##### Shared movement rules

- Troops sent on an attack or operation consume their allocated movement provisions while away instead of continuous food upkeep at their current home settlement.
- Each movement requires its full coordinate-based travel time; redeployment never teleports troops or preserves an earlier origin.
- A movement or operation launches from the troops' current station.
- Exact cancellation, diversion, destination-capture, and lost-home behavior remain open.

#### Battle commitment

- Combat has no casualty-triggered retreat or automatic retreat function.
- Defenders can manually move troops away before the incoming operation resolves.
- An operation leader can recall an operation before combat when the operation rules permit it.
- Once combat resolution begins, participating troops cannot disengage.
- Every unit on the defeated side is lost.
- The winning side retains its deterministic survivors.
- Defeated troops are not captured, displaced, or automatically returned.

#### Battle participation and reports

- Every player whose troops participate in a battle receives a battle report.
- Each participant receives exact information about their own committed troops, casualties, and survivors.
- Participants see aggregate totals for their side rather than exact per-player allied armies.
- Enemy information remains limited by scouting, watchtower detection, and other intelligence gained before or during the battle.
- A token support contingent cannot bypass scouting and reveal exact enemy composition.
- Casualties cannot be assigned selectively by an operation leader or settlement owner.
- Combat calculates a casualty rate for each unit type.
- Losses for each unit type are distributed proportionally among every owner who contributed that type.
- Ownership never changes a unit's exposure or gives it casualty priority.
- Army combat resolves through simultaneous aggregate rounds by unit type.
- Each round applies attack values, visible class-counter bonuses, armor mitigation, and hit points to determine cohort losses.
- Rounds continue deterministically until one side is defeated.
- If both sides are completely destroyed in the same round, the defense holds, the attack objective fails, and any attacking noble is lost.

- Combat resolves deterministic internal phases within the same one-minute tick.
- Walls have 5 levels, with each level increasing structural hit points, defensive benefit, and settlement resistance.
- During the first phase, rams attack walls and catapults bombard the operation's declared building target.
- Catapult bombardment occurs before the main army battle, so catapults can damage their target even when the attacking army subsequently loses.
- Intact fortifications reduce catapult effectiveness, and building durability or damage caps prevent small sacrificial forces from cheaply deleting critical infrastructure.
- Catapults that fire during bombardment still participate as vulnerable units in the subsequent battle and can be destroyed.
- Surviving armies then fight using the defensive benefits of whatever fortifications remain effective.
- Siege damage reduces structural hit points rather than building levels.
- Partially damaged buildings retain their level and functionality subject to damage effects.
- A building at zero structural hit points becomes a nonfunctional ruin but retains its previous level.
- Every building, including the headquarters, can be reduced to a ruined state.
- Damaged walls and buildings require manual repair.
- Repairs consume resources and construction time.
- Repairing or reconstructing a ruined building restores its existing level rather than restarting it at level 1.
- A ruined headquarters retains access to an emergency repair action so the settlement cannot become permanently unrecoverable.
- Structures do not recover siege damage automatically.
- These phases do not require live player input and do not extend combat beyond its resolution tick.
- Exact unit classes, matchup values, casualty calculation, siege damage, fortification durability, and repair rules remain open.

### 13. Scouting

- Scouting is performed through active scout missions.
- Scout missions resolve using the same server-authoritative movement and one-minute timing rules as other movements.
- Information is revealed in tiers according to the strength of the scouting force compared with the target's counter-scouting capability.
- Better scouting can progressively reveal economic, structural, military, and movement information.
- Scouting creates uncertainty through incomplete information; combat itself remains deterministic.
- Exact information tiers, scout losses, counter-scout rules, and interactions with active operations remain open.

### 14. Watchtowers and operation detection

- Operations are not announced to the target immediately when launched.
- Watchtowers are unlocked from settlement creation but must be constructed before they provide detection.
- Watchtowers have 5 levels and use nested basic, improved, and advanced detection ranges.
- Every Watchtower upgrade expands all three detection ranges.
- An operation becomes visible when its route enters the detection radius of a watchtower belonging to the defender or one of the defender's allies.
- Alliance members automatically share watchtower detections.
- Border watchtowers can therefore provide earlier warning for settlements deeper inside allied territory.
- Slow noble and siege operations generally provide more warning than fast raids because they spend longer travelling through detected space.

Detection information is revealed progressively:

1. Basic detection reveals the target and arrival minute.
2. Improved detection can reveal the origin and an approximate army-size category.
3. Advanced detection can reveal approximate unit classes and siege presence.
4. Scouting and other intelligence can provide more precise composition information and indications of noble presence.

Exact troop numbers, noble presence, and the operation's objective are not automatically revealed by basic detection. Exact watchtower ranges, information thresholds, and counter-intelligence mechanics remain open balance decisions.

#### Offline warning policy

- Watchtower detection is the only military warning protection for offline players after new-player protection ends.
- Noble operations do not receive a guaranteed minimum detection period.
- The game does not provide a daily sleep window during which combat is prevented; night protection is handled through the movement rest, provisions, and fatigue system.
- The game does not provide an invulnerable vacation mode.
- A world account has one primary owner and can invite additional co-managers.
- The primary owner can grant each co-manager any subset of the permissions available on the account, including full gameplay control.
- Co-managers use their own identities and logins rather than sharing the owner's credentials.
- Every owner and co-manager action is attributed in an account audit log.
- Each world configures a small co-manager limit; a starting default is one owner plus two co-managers.
- Each human identity can participate in only one account in a given world, either as its owner or as a co-manager.
- A person cannot own one account while managing another account in the same world.
- Once an identity participates in an account, it cannot switch to another account in that world for the remainder of the season.
- Exact invitation rules and permission categories remain open.

#### Inactivity

- Players receive a warning period before being classified as inactive.
- The inactivity threshold is configured per world, with approximately 14 days as the default.
- After the inactivity threshold, the player's settlements become neutral settlements controlled by the game AI.
- Neutralized settlements continue producing and functioning under AI control rather than stopping production first.
- Outgoing actions are cancelled when neutralization occurs.
- Travelling troops and support return to their associated settlements and become neutral AI assets.
- Foreign support stationed at a neutralizing settlement returns to its owner.
- Active market orders and incomplete trades are cancelled, with travelling merchants returning their cargo.
- Alliance and squad membership ends.
- Governing nobles are removed and their bound gold becomes stored gold in the associated neutral settlement.
- Neutral AI settlements produce resources, construct buildings, recruit troops, and defend themselves.
- Neutral AI settlements do not trade, launch attacks, support players, form alliances, or conquer.
- Exact inactivity timing and AI decision-making remain open.

### 15. Alliances

- A squad is the primary player group.
- Players form and join squads before those squads necessarily belong to an alliance.
- Each squad has a world-configured capacity between 10 and 20 members.
- Every squad has one commander.
- Alliances are composed of squads and recruit squads rather than maintaining one flat player roster.
- There is no cap on the number of squads that can join an alliance.
- Every alliance has one alliance leader plus alliance-wide diplomatic, recruiting, and administrative roles.
- Alliances and squads use custom roles with granular permissions.
- The game provides sensible default roles including alliance leader, squad commander, officer, diplomat, and recruiter.
- An alliance is required to achieve world domination and win a season.
- A squad joining an alliance enters an integration period.
- A player joining an already integrated squad also completes an individual integration period.
- Integrating players receive relevant chat immediately.
- Their settlements are not treated as alliance-held for world-domination verification during integration.
- Shared watchtower detection, alliance operation tools, and alliance battle reports remain locked until integration completes.
- Squads or members joining during active world-domination verification cannot satisfy the victory condition until that verification ends or resets, even if ordinary integration completes.
- Players and squads can switch affiliations immediately, but joining always restarts the relevant integration period.

#### Alliance diplomacy

- Alliances can establish non-aggression pacts and wars with other alliances.
- Diplomatic relationships are visible only to the participating alliances, not announced worldwide.
- Diplomacy is initially a formal declaration and record rather than an enforced gameplay restriction.
- A non-aggression pact does not technically prevent attacks.
- Diplomatic relationships do not automatically share watchtowers, operations, reports, or victory progress.

#### Squad performance and season rewards

- Squad performance is tracked within the world.
- When an alliance wins, its best-performing eligible squads receive season rewards.
- High-performing squads from the opposing or losing side also receive season rewards.
- Rewards are account-level recognition or cosmetics and cannot grant power in a future season.
- The performance formula, reward scope, number of rewarded squads, losing-side eligibility, and tie handling are intentionally backlogged.
- The system should recognize mentorship separately from raw military ranking so that teaching newer players does not directly undermine a squad's competitive reward prospects.

#### Alliance cohesion bonus

- Alliances receive a modest shared economic or logistical bonus.
- Every eligible member receives the same percentage bonus.
- The bonus does not modify combat strength, troop movement speed, watchtower range, scouting strength, noble power, or conquest calculations.
- Only fully integrated, active squads count when calculating dilution.
- Alliances containing up to four eligible squads receive the configured maximum bonus.
- Beginning with the fifth squad, the bonus decreases linearly for every additional squad.
- A world setting greater than four defines the squad count at which the bonus reaches 0%.
- Alliances can continue adding unlimited squads after reaching 0%, but receive no cohesion bonus.
- Having fewer than four squads does not increase the bonus, so the system does not reward splitting into extremely small alliances.
- For alliances with more than four squads, the calculation is:

  `bonus = maximumBonus × max(0, (zeroBonusSquads - squadCount) / (zeroBonusSquads - 4))`

- Alliances with four or fewer squads receive `maximumBonus`.
- Exact maximum bonus, zero-bonus squad count, eligible bonus categories, and activity rules are world balance settings.
- Separate small alliances can retain their own cohesion bonuses while cooperating through private diplomacy and manual coordination.
- Diplomatic cooperation does not merge watchtower intelligence, alliance operation tools, battle reports, settlement ownership, or world-domination progress.
- Only one alliance can satisfy the greater-than-60% world-domination condition, so a coalition does not share victory.
- Splitting a dominant group into informal sister alliances is a known circumvention risk; the loss of shared systems and shared victory is the initial intended cost, subject to playtesting.

#### Sister-alliance monitoring

- Playtesting must explicitly measure whether the loss of shared systems and shared victory sufficiently discourages dominant groups from splitting into coordinated sister alliances.
- Relevant signals include long-lived non-aggression relationships, repeated reciprocal support, synchronized attacks against the same targets, frequent squad movement between the same alliances, persistent avoidance of mutual combat, and late-season merges.
- These signals are analytics for design evaluation, not automatic evidence of cheating or grounds for punishment.
- Automatic hidden-coalition classification is avoided initially because legitimate coalitions create false positives and unwanted support could otherwise be used for griefing.
- Split, merge, and integration delays should prevent immediate bonus manipulation around major battles or world-domination verification.
- A possible post-MVP mitigation is a voluntary military-cooperation pact that unlocks cross-alliance operations, intelligence, and reports while combining all participating alliances' integrated squad counts for cohesion-bonus dilution.

- Exact integration duration, permission definitions, squad recruitment, alliance creation, and victory-contribution rules remain open.
- Informal external coalitions cannot be prevented completely and do not automatically share formal alliance systems.

### 16. Monetization

The game uses a fair, non-pay-to-win monetization model. Paid products cannot provide power, speed, information, protection, economic output, or exclusive gameplay options within a world.

#### Free access

- The core game is free to access.
- Free players receive every system and tool required to compete fairly.
- All civilizations, units, strategic information systems, notifications, management tools, and automation considered necessary for normal play are available without payment.

#### Cosmetic season pass

Each season can offer an optional cosmetic pass containing items such as:

- Settlement visual themes
- Banners and heraldry
- Profile frames and titles
- Operation-map visual effects
- Battle-report presentation themes
- Recognizable cosmetic unit variants
- Account-level achievements and historical profile displays

The season pass does not contain world resources, troops, speedups, or gameplay bonuses.

#### Supporter membership

An optional membership can provide:

- Monthly cosmetic currency
- Expanded cosmetic profile and alliance customization
- Additional simultaneous world slots
- Cosmetic pass discounts
- Permanent supporter badges
- Access to archived completed-season statistics

Membership cannot improve a player's position within an active world.

#### Direct cosmetic purchases

- Players can purchase individual cosmetic items and clearly described bundles.
- The game does not sell randomized loot boxes.
- Paid cosmetics preserve recognizable unit silhouettes and do not obscure strategically relevant information.

#### Premium currency

- Any premium cosmetic currency is account-bound and completely separate from in-world gold.
- Premium currency cannot be traded between players.
- Premium currency cannot be converted into gold, resources, troops, market assets, or world progression.

#### Prohibited sales

The game does not sell:

- Gold or other resources
- Troops or nobles
- Construction or recruitment speed
- Additional active production queues
- Additional workers, merchant capacity, or food-upkeep relief
- Combat bonuses
- Watchtower or scouting information
- Protection from attacks
- Preferential market access
- Exclusive civilizations or units
- Gameplay automation unavailable to free players

If cosmetic revenue cannot sustain development, paid access to additional worlds or clearly separated fixed-price competitive seasons may be considered. Selling gameplay advantages is not an acceptable fallback.

### 17. Fair play and account participation

- Each human identity can participate in only one account per world.
- Participation as a co-manager counts as that person's one account for the world.
- Multiple people using the same network is allowed and is not proof of cheating.
- Household and shared-network situations can be declared or reviewed without requiring separate internet connections.
- Multi-account detection can use account relationships, device and session signals, market behavior, support patterns, and action history.
- Enforcement does not rely on IP address alone.
- Bots and external scripts that perform gameplay actions are prohibited.
- Only automation, queues, templates, and management tools built into the game are allowed.
- Every consequential action is validated by the authoritative server.
- Exact identity verification, detection thresholds, review processes, and sanctions remain open.

### 18. New-player protection

- New players receive attack protection for a duration configured by the world.
- Protection ends early when the protected player initiates a hostile action.
- Hostile actions include attacks, siege, hostile scouting, and committing troops to an offensive operation.
- Economic actions, relocation, and defensive support do not end protection.
- New accounts can enter a world only during an early-season join window configured for that world.
- Players arriving after a world's join window are directed to a newer world.
- When invited by a squad, the server attempts to place the new settlement near that squad.
- Squad proximity is subject to density, fairness, and anti-abuse constraints; players cannot choose exact coordinates.
- Players without a squad invitation spawn in a balanced low-density location selected by the server.
- Exact duration, warning UI, and edge cases involving alliance operations remain open.
- The detailed onboarding and guided-goal experience is intentionally backlogged.

### 19. Initial MVP content

- The first public MVP contains one playable civilization.
- The MVP uses the shared base-unit roster and validates the core operation, economy, raid, and conquest loops before adding civilization asymmetry.
- Civilization variants and additional civilizations are post-MVP content.
- Technologies are excluded from the MVP.
- Five Headquarters or Town Hall tiers and other building progression provide the MVP's progression and unit unlocks.
- Every Headquarters or Town Hall tier upgrade grants workers in the MVP.
- Economic and military branch upgrades, their bonuses, and broader development-milestone worker grants are deferred.
- Detailed building roles are defined in `docs/BUILDINGS.md`.
- All MVP buildings are unlocked for construction from settlement creation.
- A new settlement begins with tier-1 Headquarters or Town Hall, warehouse, granary, farm, lumber production building, stone quarry, iron mine, gold mine, and the market already constructed.
- The initial building roster contains:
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
  - Market
  - Noble building
- Exact building names, levels, world population, map size, and balance values remain open.

## Explicitly removed mechanics

- Second- and millisecond-level military timing
- Noble trains
- Repeated loyalty-reduction attacks
- Precision sniping as a conquest requirement
- Prolonged battles that require players to remain online and react continuously

## Open design areas

These should be decided roughly in this order because earlier decisions constrain later systems:

1. Numerical combat balance, fortification durability, and scouting thresholds
2. Exact alliance permissions and backlogged anti-consolidation rules
3. Multi-account detection and enforcement details
4. Backlogged trade and transfer anti-grief safeguards
5. Inactivity timing and neutral-AI details
6. Backlogged new-player guide and onboarding
7. MVP world size and numerical economy balance

## First product scope

The first playable prototype should test the defining loop:

1. Develop a settlement.
2. Build an army.
3. Create an operation.
4. Request and commit allied troops.
5. Launch using minute-level timing.
6. Resolve combat.
7. Raid or conquer based on the battle result and occupation strength.

The first public MVP uses one civilization and no technology tree. Systems that do not help validate this loop should remain outside the initial prototype.
