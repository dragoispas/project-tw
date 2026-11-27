# Balance Configuration

## Status

All values in this document are provisional defaults for the accelerated private test world. They are not locked game balance.

Rules:

- Values live in versioned configuration.
- A world snapshots one config version at creation.
- Running-world values do not change silently.
- Balance changes normally require a world reset.
- Reports retain the config version used for resolution.

## Configuration shape

```text
gameConfig
  metadata
  world
  speed
  spawn
  economy
  foodUpkeep
  granary
  expeditionSupply
  buildings
  units
  counters
  combat
  siege
  movement
  scouting
  watchtowers
  raiding
  conquest
  neutralAi
  squads
```

All percentages use fixed-point integers in implementation.

## Private-world defaults

### World

- Maximum invited players: 30
- Intended active players: 10–30
- Neutral settlements generated per player: 2
- Military tick: 60 real seconds
- World join window: controlled by administrator
- World victory: disabled
- Alliances: disabled
- Markets: instant gold-quoted trades, no merchants
- Technologies: disabled
- Civilizations: one

### Speed multipliers

Use separate multipliers so testing can accelerate progression without making movement unreadable:

- Resource production: 12x. The live testing control is `worlds.config.productionSpeed`; a missing value means 1. It also multiplies food upkeep.
- Construction and repair: 12x. The live testing control is `worlds.config.constructionSpeed`; a missing value means 1. The page buttons set both speeds together.
- Military recruitment: 12x
- Food upkeep and starvation: 12x
- Military travel: 6x
- Neutral-AI decisions: 12x

The displayed duration is always the accelerated duration experienced by testers.

## Economy

### Starting state

- Food: 1,500
- Wood: 1,500
- Stone: 1,000
- Iron: 800
- Gold stored: 0
- Gold reserve: 10,000
- Workers: 40
- Initial unassigned workers: 10
- Granary capacity: 5,000
- Warehouse capacity per non-food resource: 5,000
- Constructed at settlement creation: Headquarters or Town Hall tier 1, warehouse, granary, farm, lumber production building, stone quarry, iron mine, and gold mine
- Every other world-enabled building is unlocked but unconstructed

### Base production per assigned worker per production hour

Values before the world production multiplier:

- Food: 8
- Wood: 7
- Stone: 5
- Iron: 4
- Gold: 0.25

Gold production uses fixed-point arithmetic.

### Production-building model

- Resource buildings have no worker-assignment cap.
- Farm, lumber production building, stone quarry, and iron mine maximum level: 5
- Starting per-worker output multipliers by level: 1.00x, 1.25x, 1.50x, 1.75x, 2.00x
- Gold mine maximum level: 1
- Gold mine per-worker output multiplier: 1.00x
- Any number of workers can be assigned to the Gold Mine; its finite reserve remains the total-output constraint.

Production-building upgrades improve the value of every assigned worker without imposing worker-slot micromanagement.

### Worker grants

- Food upkeep: 1 per production hour
- Workers are granted on every Headquarters or Town Hall tier upgrade in the private slice.
- Manual worker recruitment is not part of the private slice.
- Development-milestone worker grants are deferred until after the core economy loop is tested.
- Worker grant amounts by tier are configurable but not yet final.
- Workers are generic and reassign immediately in the private slice.

### Warehouse

- Stores wood, stone, and iron.
- Level 1 capacity per stored resource: 5,000
- Capacity growth per level: 1.65x
- Maximum level: 10
- Production at capacity is discarded.

Stored gold is uncapped. Mining is limited only by the remaining gold reserve.

### Granary

- Stores food.
- Level 1 capacity: 5,000
- Capacity growth per level: 1.65x
- Maximum level: 10
- Food production at capacity is discarded.
- Stored food covers upkeep deficits, recruitment costs, and expedition provisions.

### Food upkeep

- Workers, troops, merchants, and other population units consume food upkeep.
- Food upkeep is accrued when settlement economy state is materialized.
- A settlement with negative net food consumes stored food from the granary.
- When the granary cannot cover the deficit, starvation begins.
- Default starvation priority: preserve nobles, then workers, then ordinary troops by proportional food upkeep.
- The private slice uses the default starvation priority only; per-settlement and per-expedition custom policies are deferred.

### Expedition supply

- Movement launch UI recommends provisions for the expected expedition duration.
- Players may choose less than the recommendation.
- Provision capacity is capped at expected duration plus 25% safety margin.
- Provisions do not count as raid loot, but provision capacity may reduce loot capacity if later simulations require that constraint.
- Unused provisions return to the relevant granary when a movement ends.
- Relocation deposits unused provisions into the destination granary.
- Attacks can use raided food for the return trip, reducing returned loot.

## Generic building progression

Unless overridden:

- Cost growth per level: 1.45x
- Required worker-hour growth per level: 1.35x
- Integer costs round up.
- Construction resources are spent upfront.
- Construction duration is `remainingWorkerHours / assignedConstructionWorkers`.
- Assigned construction workers can change at any time.
- Zero assigned workers pauses construction.
- Construction workers consume food and produce no resources.
- Cancellation returns the wood, stone, and iron spent, rounded down. No progress returns 100%. The refund falls in a straight line to 50% when the project is about to finish. Refunded resources stop at the warehouse cap.

### Headquarters or Town Hall

- Maximum tier: 5
- Tier 1 exists at spawn.
- Every upgrade through tiers 2–5 grants workers.
- Provisional grants: tier 2 adds 5, tier 3 adds 10, tier 4 adds 15, and tier 5 adds 20.
- Tier 1 is the starting 10 villagers and adds no further grant.
- Economic and military branch bonuses are deferred beyond the MVP.

Building availability:

- Every building enabled for the world is unlocked for construction from settlement creation.
- Headquarters or Town Hall tiers do not gate building construction.

### Military buildings

- Barracks maximum level: 5
- Archery range maximum level: 5
- Stable maximum level: 5
- Siege workshop maximum level: 5
- Every level increases recruitment speed. Provisional speed multipliers are 1.00x, 1.25x, 1.50x, 1.75x, and 2.00x. Training time is the base time divided by that multiplier.

Units available at building level 1:

- Barracks 1: spearman
- Barracks 1: swordsman
- Archery range 1: archer
- Stable 1: scout
- Stable 1: light cavalry
- Stable 1: heavy cavalry
- Siege workshop 1: ram
- Siege workshop 1: catapult

### Wall

- Maximum level: 5
- Starting defensive multiplier: 1.10x
- Additional multiplier per level: +0.05x
- Structural hit points at level 1: 1,000
- Hit-point growth per level: 1.5x

### Watchtower

- Maximum level: 5
- Level 1 is available to construct from settlement creation but does not exist at spawn
- Maximum detection radius by level: 3, 5, 8, 12, 17 coordinate units
- Basic, improved, and advanced detection use nested bands within that radius.
- Every level expands all three bands.
- Structural hit points use the generic building durability formula.

### Noble building

- Maximum level: 1
- Available to construct from settlement creation
- One noble can train at a time
- Noble gold requirement: 10,000
- Noble base training time: 24 production hours before speed multiplier

The gold requirement equals every settlement’s total gold reserve.

## Unit defaults

Values are starting points for simulation, not final balance.

### Spearman

- Attack: 10
- Hit points: 90
- Armor: 5
- Food upkeep: 1
- Base travel: 18 minutes per coordinate unit
- Carrying capacity: 25
- Training time: 12 minutes
- Cost: 60 food, 40 wood, 20 iron
- Bonus: +150% attack against light and heavy cavalry

### Swordsman

- Attack: 18
- Hit points: 130
- Armor: 15
- Food upkeep: 1
- Base travel: 22 minutes per coordinate unit
- Carrying capacity: 15
- Training time: 18 minutes
- Cost: 50 food, 30 wood, 70 iron

### Archer

- Attack: 24
- Hit points: 70
- Armor: 3
- Food upkeep: 1
- Base travel: 20 minutes per coordinate unit
- Carrying capacity: 10
- Training time: 18 minutes
- Cost: 60 food, 80 wood, 20 iron
- Bonus: +40% attack against spearmen and swordsmen

### Scout

- Attack: 2
- Hit points: 50
- Armor: 1
- Food upkeep: 1
- Base travel: 8 minutes per coordinate unit
- Carrying capacity: 0
- Training time: 15 minutes
- Cost: 80 food, 50 wood, 20 iron
- Scout strength: 10

### Light cavalry

- Attack: 38
- Hit points: 125
- Armor: 8
- Food upkeep: 2
- Base travel: 10 minutes per coordinate unit
- Carrying capacity: 80
- Training time: 30 minutes
- Cost: 120 food, 60 wood, 100 iron
- Bonus: +100% attack against archers, scouts, rams, and catapults

### Heavy cavalry

- Attack: 65
- Hit points: 260
- Armor: 28
- Food upkeep: 4
- Base travel: 15 minutes per coordinate unit
- Carrying capacity: 50
- Training time: 60 minutes
- Cost: 220 food, 80 wood, 300 iron
- Bonus: +25% attack against non-spearman infantry

### Ram

- Attack: 5
- Hit points: 220
- Armor: 20
- Food upkeep: 5
- Base travel: 30 minutes per coordinate unit
- Carrying capacity: 0
- Training time: 90 minutes
- Cost: 100 food, 350 wood, 150 iron
- Wall damage: 60

### Catapult

- Attack: 5
- Hit points: 160
- Armor: 10
- Food upkeep: 8
- Base travel: 30 minutes per coordinate unit
- Carrying capacity: 0
- Training time: 120 minutes
- Cost: 100 food, 500 wood, 300 stone, 250 iron
- Building damage: 50

### Noble

- Attack: 1
- Hit points: 100
- Armor: 5
- Food upkeep: 10
- Base travel: 35 minutes per coordinate unit
- Carrying capacity: 0
- Gold bound: 10,000

## Movement

Travel formula before world-speed acceleration:

`duration = euclideanDistance × slowestUnitMinutesPerCoordinate`

Then:

1. Divide by military-travel multiplier.
2. Round arrival up to the next whole-minute military tick.

Minimum hostile travel time:

- 2 military ticks

This prevents zero-duration attacks between extremely close coordinates.

## Combat

### Armor

Provisional mitigation:

`damageMultiplier = 100 / (100 + armor)`

Maximum mitigation:

- 75%

### Aggregate rounds

- Simultaneous damage
- One round represents an abstract combat exchange
- Damage is allocated across target unit types using configured class exposure weights
- Fractional casualties carry between rounds as fixed-point remainder
- Final displayed casualties are integers

### Target exposure

Starting exposure weights:

- Ordinary combat units: 1.0
- Scouts: 0.5
- Rams: 1.5
- Catapults: 1.5
- Noble: 0.5 while another attacking combat unit survives

The noble becomes normally exposed when no other attacking combat unit remains.

### Mutual destruction

- Defender succeeds
- Attack objective fails
- Noble is lost

## Siege

- Siege occurs before army rounds.
- Wall mitigates catapult building damage by 50% while above 0 HP.
- Rams apply full configured wall damage.
- Catapults apply damage to one declared target.
- Buildings retain level while damaged or ruined.

Generic structural hit points:

- Level 1: 800
- Growth per level: 1.45x

Repair:

- Resource cost per missing HP: configurable by building category
- Repair time per missing HP: configurable
- Emergency HQ repair restores 10% HP before normal repairs can continue

## Scouting

Provisional information thresholds use:

`scoutRatio = attackerScoutStrength / max(1, defenderCounterScoutStrength)`

Tiers:

- Below 0.5: mission detected; no useful information
- 0.5 or greater: resources and building levels
- 1.0 or greater: stationed troop size bands
- 1.5 or greater: approximate unit classes and support
- 2.0 or greater: exact local troop counts for the snapshot

Exact outgoing operation details remain hidden in the slice.

## Detection

Approximate size bands:

- Tiny
- Small
- Medium
- Large
- Massive

Thresholds are based on total food upkeep rather than raw unit count.

Detection tier by watchtower depth:

- Outer 40% of radius: target and arrival
- Middle 40%: origin and size band
- Inner 20%: approximate classes and siege presence

## Raiding

Protected ordinary-resource reserve:

`protected = baseReserve + developmentPoints × reservePerPoint`

Provisional values:

- Base reserve: 250 of each ordinary resource
- Reserve per development point: 5
- Gold protected: 0

Resource loot priority:

1. Attacker-selected priority
2. Gold
3. Food
4. Wood
5. Stone
6. Iron

Loot divides by surviving carrying capacity per contributor.

## Conquest

Provisional occupation power:

`occupationPower = sum(survivingUnitCount × unitOccupationWeight)`

Starting weights:

- Spearman: 1
- Swordsman: 1.2
- Archer: 0.8
- Scout: 0
- Light cavalry: 1.5
- Heavy cavalry: 3
- Ram: 0
- Catapult: 0
- Noble: 10

Settlement resistance:

`resistance = 50 + developmentPoints × 2 + survivingWallLevel × 20`

Conquest succeeds when:

`occupationPower >= resistance`

These formulas require simulation before the first conquest test.

## Neutral AI

- Decision interval: 30 real minutes
- Resource safety reserve before spending: 20%
- Primary priorities: food pressure, granary pressure, production bottleneck, warehouse pressure, wall, defensive troops
- Never spend gold on a noble
- Defensive mix target:
  - 40% spearmen
  - 35% swordsmen
  - 25% archers

Neutral strength should increase over test time but remain conquerable.

## Squad defaults

- Maximum members in private slice: 20
- One commander
- No integration delay
- No alliance or cohesion calculation

## Balance review gates

Run deterministic simulations before implementation sign-off for:

1. Equal-resource mixed armies
2. Spearmen against both cavalry classes
3. Light cavalry against archers and siege
4. Heavy cavalry against general infantry
5. Wall levels with and without rams
6. Catapult damage against each building tier
7. Raid payback by unit type and distance
8. Noble survival and occupation thresholds
9. Gold time-to-noble
10. Neutral-settlement growth over seven accelerated days
11. Headquarters worker-grant pacing
12. Food-upkeep breakpoints for workers and army sizes
13. Expedition provision defaults, under-supply risk, and recall refunds
14. Granary capacity and starvation warning windows
15. Support request food burden and accepted-support upkeep

No provisional value becomes a locked design rule merely because it appears in this file.
