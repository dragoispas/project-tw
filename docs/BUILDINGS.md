# Buildings

## Document status

This document defines settlement buildings and building progression for the game.

- Building roles and progression relationships are design decisions unless marked open.
- Exact costs, worker-hour requirements, level caps, hit points, upgrade requirements, and numerical bonuses remain balance settings.
- Current docs use **Headquarters** as the building name, but it may be renamed to **Town Hall** later.

## Building principles

- Every settlement can eventually construct all buildings available to its native civilization.
- Every building enabled for the world is unlocked for construction from settlement creation.
- Buildings do not create mutually exclusive specialization paths in the current design.
- Production buildings provide worker assignment capacity rather than creating workers directly.
- Workers are granted by Headquarters or Town Hall upgrades.
- Additional development-milestone worker grants may be added later.
- There is no population-capacity or housing building.
- Food pressure comes from food upkeep and granary storage, not a hard population cap.
- Buildings can be damaged and ruined by siege.
- A ruined building keeps its level but loses functionality until repaired.
- Repair restores structural hit points without resetting the building to level 1.

## Building Roster

Current defined buildings:

- Headquarters
- Warehouse
- Granary
- Farm
- Lumber production building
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
- Market

Candidate or optional buildings:

- Guardhouse

## Buildings At Settlement Creation

Only these buildings exist when a settlement is created:

- Headquarters or Town Hall at tier 1
- Warehouse
- Granary
- Farm
- Lumber production building
- Stone quarry
- Iron mine
- Gold mine

Every other enabled building is unlocked immediately but must be constructed.

## Common Building Rules

### Levels

Most buildings are upgradeable. A building's level can affect:

- Worker assignment capacity
- Production efficiency
- Recruitment throughput
- Unit unlocks
- Structural hit points
- Defensive or intelligence strength
- Prerequisites for other buildings

### Construction and Repair

- Construction spends its resource cost upfront.
- Each construction project requires a configured number of worker-hours.
- Construction progress follows:

  `construction duration = remaining worker-hours / assigned construction workers`

- Players can increase or decrease the number of assigned construction workers at any time.
- Setting assigned construction workers to zero pauses the project without losing progress.
- Construction workers continue consuming food but produce no resources.
- Cancelling construction returns a configured portion of its invested resources.
- Building upgrades are queued and completed by server-authoritative scheduled actions.
- Damaged buildings can be repaired.
- A ruined building is nonfunctional until repaired.
- A ruined Headquarters must expose an emergency repair path so a settlement cannot become permanently stuck.

### Headquarters or Town Hall

Role:

- Core settlement administration building.
- Exists at tier 1 when a settlement is created.
- Has 5 major tiers rather than many small levels.
- Grants additional workers on every tier upgrade.

Important constraints:

- Tier 1 is the common base tier.
- Worker grants happen automatically when tiers 2 through 5 complete.
- Each tier's worker grant applies exactly once per settlement.
- Headquarters rushing should not be universally optimal; upgrade prerequisites or costs should force meaningful development.
- Economic and military branch upgrades may later let players choose one upgrade first and return for the others.
- Branch upgrades and their bonuses are not yet defined.

Open:

- Final name: Headquarters, Town Hall, or civilization-specific equivalent.
- Worker grant amounts by tier.
- Exact tier prerequisites.
- Future economic and military branch upgrades.

## Economy Buildings

### Farm

Role:

- Produces food.
- Provides worker assignment slots for food production.
- Supports food upkeep, recruitment costs, granary recovery, and expedition provisions.
- Has 5 levels.

Design notes:

- Every level increases worker assignment capacity.
- Levels 3 and 5 may provide modest production-efficiency milestones.
- Farm strength should be important without making food settlements snowball uncontrollably.
- Food production must be easy to understand because food drives population pressure.

### Lumber Production Building

Role:

- Produces wood.
- Provides worker assignment slots for wood production.
- Has 5 levels.

Design notes:

- Every level increases worker assignment capacity.
- Levels 3 and 5 may provide modest production-efficiency milestones.
- Wood supports common construction, light units, and siege equipment.
- Final building name remains open.

### Stone Quarry

Role:

- Produces stone.
- Provides worker assignment slots for stone production.
- Has 5 levels.

Design notes:

- Every level increases worker assignment capacity.
- Levels 3 and 5 may provide modest production-efficiency milestones.
- Stone supports headquarters, walls, and defensive structures.

### Iron Mine

Role:

- Produces iron.
- Provides worker assignment slots for iron production.
- Has 5 levels.

Design notes:

- Every level increases worker assignment capacity.
- Levels 3 and 5 may provide modest production-efficiency milestones.
- Iron supports armored and advanced military units.

### Gold Mine

Role:

- Extracts finite settlement gold reserves.
- Provides worker assignment slots for gold extraction.
- Has 1 level and cannot be upgraded.

Design notes:

- Gold extraction speed depends on assigned workers up to the mine's fixed worker capacity.
- Each settlement's total gold reserve is finite.
- Gold reserve values are separate from stored-gold balances.

## Storage Buildings

### Warehouse

Role:

- Stores wood, stone, iron, and gold.
- Provides separate storage limits for non-food stored resources.
- Has 10 levels.

Design notes:

- Every level increases storage capacity.
- Food is intentionally not stored in the warehouse.
- Stored gold is tracked separately from unmined gold reserve rules where needed.

### Granary

Role:

- Stores food.
- Buffers short periods where food consumption outpaces food production.
- Supplies recruitment costs and expedition provisions.
- Determines how much food surplus a settlement can preserve before overflow is discarded.
- Has 10 levels.

Design notes:

- Every level increases food storage capacity.
- Granary capacity is central to food-upkeep balance.
- Granary UI must show stored food, net food change, time until empty, and starvation warnings.

## Military Recruitment Buildings

### Barracks

Role:

- Recruits infantry.
- Has 5 levels.
- Every level increases recruitment speed.

Available at level 1:

- Spearmen
- Swordsmen

Higher levels do not unlock additional MVP units.

### Archery Range

Role:

- Recruits archers.
- Has 5 levels.
- Every level increases recruitment speed.

Available at level 1:

- Archers

Design notes:

- Additional ranged units and civilization variants may be considered after the MVP.

### Stable

Role:

- Recruits cavalry and scouts.
- Has 5 levels.
- Every level increases recruitment speed.

Available at level 1:

- Scouts
- Light cavalry
- Heavy cavalry or knights

Design notes:

- Stable units create speed and raiding pressure, so their costs and recruitment times must be tested carefully.

### Siege Workshop

Role:

- Constructs siege units.
- Has 5 levels.
- Every level increases recruitment speed.

Available at level 1:

- Rams
- Catapults

Design notes:

- Siege units should be powerful in coordinated operations but expensive and slow enough to create warning opportunities.

## Defensive And Intelligence Buildings

### Wall

Role:

- Provides defensive benefits to the settlement.
- Can be damaged by rams.
- Surviving wall state affects combat resolution and settlement resistance.
- Has 5 levels.

Design notes:

- Wall bonuses must be strong enough to make defense meaningful.
- Wall bonuses must not make developed settlements impossible to attack.

### Watchtower

Role:

- Detects incoming hostile movements when they enter watchtower range.
- Reveals information in tiers based on detection depth and configured thresholds.
- Is unlocked from settlement creation but must be constructed.
- Has 5 levels.
- Uses three nested detection ranges: basic, improved, and advanced.

Design notes:

- Watchtower detection is the main offline warning mechanism.
- Every level expands all three detection ranges.
- Basic detection reveals target and arrival.
- Improved detection reveals origin and approximate army size.
- Advanced detection reveals approximate unit classes and siege presence.
- Watchtowers do not create an invulnerable sleep window.

### Guardhouse

Status:

- Candidate defensive coordination building.

Possible role:

- Improve local defensive readiness.
- Improve support-management tools.
- Improve settlement garrison visibility.

Design caution:

- It should not become another stacking wall bonus unless playtesting shows defense needs more help.

## Expansion And Trade Buildings

### Noble Building

Role:

- Creates nobles used for conquest.
- Noble creation binds gold to the noble.
- Has 1 level.

Design notes:

- Noble availability is constrained by finite gold, construction investment, and noble creation requirements.
- Exact name, cost, and requirements remain open.

### Market

Role:

- Direct resource shipments.
- Public gold-based resource exchange.
- Public troop exchange.
- Merchant-based delivery constraints.
- Has 1 level.

## Provisional Construction Costs

These values are starting points for simulation and playtesting rather than locked balance.

- Each entry is the incremental cost to construct that level from the previous level.
- Level-1 costs are still listed for buildings created with a new settlement, even though the player does not pay those starting costs.
- Worker-hours are measured before any world construction-speed multiplier.
- Actual duration remains `worker-hours / assigned construction workers`.
- Repairs use separate rules and are not included here.

### Headquarters or Town Hall

- Tier 1 — 600 wood, 800 stone, 100 iron, 400 worker-hours
- Tier 2 — 1,200 wood, 1,800 stone, 300 iron, 900 worker-hours
- Tier 3 — 2,600 wood, 4,200 stone, 800 iron, 1,900 worker-hours
- Tier 4 — 5,600 wood, 9,500 stone, 2,000 iron, 4,200 worker-hours
- Tier 5 — 12,000 wood, 21,000 stone, 5,000 iron, 9,500 worker-hours

Headquarters costs are stone-heavy because the building represents permanent civic administration and durable public construction.

### Farm

- Level 1 — 250 wood, 100 stone, 20 iron, 100 worker-hours
- Level 2 — 500 wood, 200 stone, 50 iron, 220 worker-hours
- Level 3 — 1,000 wood, 450 stone, 120 iron, 500 worker-hours
- Level 4 — 2,200 wood, 1,000 stone, 300 iron, 1,100 worker-hours
- Level 5 — 4,800 wood, 2,200 stone, 700 iron, 2,500 worker-hours

Farm costs emphasize timber structures, fencing, drainage, and limited iron tools.

### Lumber Production Building

- Level 1 — 300 wood, 80 stone, 60 iron, 120 worker-hours
- Level 2 — 600 wood, 180 stone, 140 iron, 260 worker-hours
- Level 3 — 1,300 wood, 400 stone, 320 iron, 600 worker-hours
- Level 4 — 2,800 wood, 900 stone, 750 iron, 1,350 worker-hours
- Level 5 — 6,000 wood, 1,900 stone, 1,700 iron, 3,000 worker-hours

Lumber infrastructure remains wood-heavy while requiring progressively more iron for saws, fittings, and hauling equipment.

### Stone Quarry

- Level 1 — 250 wood, 150 stone, 80 iron, 140 worker-hours
- Level 2 — 550 wood, 350 stone, 180 iron, 320 worker-hours
- Level 3 — 1,200 wood, 800 stone, 420 iron, 720 worker-hours
- Level 4 — 2,600 wood, 1,800 stone, 950 iron, 1,600 worker-hours
- Level 5 — 5,600 wood, 4,000 stone, 2,100 iron, 3,600 worker-hours

Quarries require timber supports and iron tools; later levels also consume stone for roads, retaining walls, and processing areas.

### Iron Mine

- Level 1 — 300 wood, 180 stone, 100 iron, 160 worker-hours
- Level 2 — 650 wood, 400 stone, 240 iron, 360 worker-hours
- Level 3 — 1,400 wood, 900 stone, 550 iron, 820 worker-hours
- Level 4 — 3,000 wood, 2,000 stone, 1,250 iron, 1,850 worker-hours
- Level 5 — 6,500 wood, 4,500 stone, 2,800 iron, 4,200 worker-hours

Iron mines require substantial timber supports, stone reinforcement, and increasingly sophisticated iron equipment.

### Gold Mine

- Level 1 — 700 wood, 600 stone, 400 iron, 500 worker-hours

The Gold Mine is created with the settlement, cannot be upgraded, and never increases the settlement's finite gold reserve.

### Warehouse

- Level 1 — 300 wood, 300 stone, 50 iron, 150 worker-hours
- Level 2 — 500 wood, 450 stone, 80 iron, 240 worker-hours
- Level 3 — 800 wood, 700 stone, 130 iron, 380 worker-hours
- Level 4 — 1,300 wood, 1,100 stone, 220 iron, 600 worker-hours
- Level 5 — 2,100 wood, 1,800 stone, 350 iron, 950 worker-hours
- Level 6 — 3,400 wood, 2,900 stone, 560 iron, 1,500 worker-hours
- Level 7 — 5,500 wood, 4,700 stone, 900 iron, 2,400 worker-hours
- Level 8 — 8,900 wood, 7,600 stone, 1,450 iron, 3,800 worker-hours
- Level 9 — 14,400 wood, 12,300 stone, 2,350 iron, 6,100 worker-hours
- Level 10 — 23,300 wood, 19,900 stone, 3,800 iron, 9,800 worker-hours

Warehouse costs balance timber storage structures with stone foundations, fire resistance, and iron fittings.

### Granary

- Level 1 — 350 wood, 200 stone, 30 iron, 140 worker-hours
- Level 2 — 560 wood, 320 stone, 50 iron, 220 worker-hours
- Level 3 — 900 wood, 520 stone, 80 iron, 350 worker-hours
- Level 4 — 1,450 wood, 840 stone, 130 iron, 560 worker-hours
- Level 5 — 2,350 wood, 1,360 stone, 210 iron, 900 worker-hours
- Level 6 — 3,800 wood, 2,200 stone, 340 iron, 1,450 worker-hours
- Level 7 — 6,150 wood, 3,560 stone, 550 iron, 2,350 worker-hours
- Level 8 — 9,950 wood, 5,770 stone, 890 iron, 3,800 worker-hours
- Level 9 — 16,100 wood, 9,350 stone, 1,440 iron, 6,150 worker-hours
- Level 10 — 26,100 wood, 15,150 stone, 2,330 iron, 9,950 worker-hours

Granaries remain more timber-heavy than warehouses while using stone for dry foundations and pest-resistant storage.

### Barracks

- Level 1 — 500 wood, 300 stone, 150 iron, 250 worker-hours
- Level 2 — 1,000 wood, 650 stone, 350 iron, 550 worker-hours
- Level 3 — 2,100 wood, 1,400 stone, 800 iron, 1,200 worker-hours
- Level 4 — 4,500 wood, 3,000 stone, 1,800 iron, 2,600 worker-hours
- Level 5 — 9,600 wood, 6,500 stone, 4,000 iron, 5,700 worker-hours

### Archery Range

- Level 1 — 600 wood, 250 stone, 100 iron, 240 worker-hours
- Level 2 — 1,200 wood, 550 stone, 230 iron, 520 worker-hours
- Level 3 — 2,500 wood, 1,200 stone, 520 iron, 1,150 worker-hours
- Level 4 — 5,300 wood, 2,600 stone, 1,150 iron, 2,500 worker-hours
- Level 5 — 11,300 wood, 5,600 stone, 2,500 iron, 5,500 worker-hours

### Stable

- Level 1 — 800 wood, 450 stone, 250 iron, 350 worker-hours
- Level 2 — 1,650 wood, 950 stone, 550 iron, 750 worker-hours
- Level 3 — 3,500 wood, 2,050 stone, 1,250 iron, 1,650 worker-hours
- Level 4 — 7,500 wood, 4,400 stone, 2,800 iron, 3,600 worker-hours
- Level 5 — 16,000 wood, 9,500 stone, 6,200 iron, 7,900 worker-hours

### Siege Workshop

- Level 1 — 1,400 wood, 800 stone, 700 iron, 700 worker-hours
- Level 2 — 2,900 wood, 1,700 stone, 1,500 iron, 1,500 worker-hours
- Level 3 — 6,100 wood, 3,600 stone, 3,300 iron, 3,300 worker-hours
- Level 4 — 12,800 wood, 7,600 stone, 7,200 iron, 7,200 worker-hours
- Level 5 — 27,000 wood, 16,000 stone, 15,500 iron, 15,500 worker-hours

Military-building costs reflect larger training grounds, specialist equipment, workshops, and durable facilities. The Siege Workshop is deliberately expensive enough to impose a severe early economic trade-off.

### Wall

- Level 1 — 250 wood, 800 stone, 100 iron, 350 worker-hours
- Level 2 — 550 wood, 1,800 stone, 250 iron, 800 worker-hours
- Level 3 — 1,200 wood, 4,000 stone, 600 iron, 1,800 worker-hours
- Level 4 — 2,600 wood, 9,000 stone, 1,400 iron, 4,000 worker-hours
- Level 5 — 5,600 wood, 20,000 stone, 3,200 iron, 9,000 worker-hours

Wall construction is intentionally stone-heavy, with wood used for scaffolding and iron for gates and reinforcement.

### Watchtower

- Level 1 — 450 wood, 600 stone, 120 iron, 300 worker-hours
- Level 2 — 900 wood, 1,300 stone, 280 iron, 650 worker-hours
- Level 3 — 1,900 wood, 2,800 stone, 650 iron, 1,450 worker-hours
- Level 4 — 4,000 wood, 6,000 stone, 1,450 iron, 3,200 worker-hours
- Level 5 — 8,500 wood, 12,800 stone, 3,200 iron, 7,000 worker-hours

### Noble Building

- Level 1 — 5,000 wood, 8,000 stone, 5,000 iron, 6,000 worker-hours

The Noble Building is a major civic and military investment in addition to the gold required to create a noble.

### Market

- Level 1 — 700 wood, 500 stone, 150 iron, 350 worker-hours

The Market is comparatively accessible; merchants, travel time, and carrying capacity remain the primary limits on trade throughput.

Guardhouse costs are intentionally omitted until the building is accepted into the roster and its role and level cap are defined.

## Provisional Troop Recruitment Costs

These are per-unit starting values for simulation and remain open to balance changes.

- Troop recruitment uses food, wood, and iron.
- Stone is not used for ordinary troop recruitment; Catapults are the siege exception because they include counterweight material and an initial ammunition stock.
- Food represents training support, initial equipment provisioning, and preparation before the unit enters ongoing food upkeep.
- Wood represents shafts, bows, shields, saddles, vehicle frames, and siege frames.
- Iron represents weapons, armor, tools, harness fittings, and mechanical reinforcement.
- Costs are paid when recruitment is queued.
- Base training times apply before world-speed and recruitment-building bonuses.
- Recruitment-building upgrades reduce training time but do not reduce resource costs.

### Barracks Units

#### Spearman

- Cost — 60 food, 40 wood, 20 iron
- Base training time — 12 minutes
- Food upkeep — 1 per production hour

The wooden shaft and shield make wood a significant part of the cost, while the spearhead and basic equipment require relatively little iron.

#### Swordsman

- Cost — 50 food, 30 wood, 70 iron
- Base training time — 18 minutes
- Food upkeep — 1 per production hour

Swordsmen require substantially more iron than spearmen for swords, armor, and reinforced equipment.

### Archery Range Units

#### Archer

- Cost — 60 food, 80 wood, 20 iron
- Base training time — 18 minutes
- Food upkeep — 1 per production hour

Archers are wood-heavy because of bows, arrows, and shafts, with limited iron used for arrowheads and sidearms.

### Stable Units

#### Scout

- Cost — 80 food, 50 wood, 20 iron
- Base training time — 15 minutes
- Food upkeep — 1 per production hour

Scout cost emphasizes the horse, saddle, light equipment, and training rather than armor.

#### Light Cavalry

- Cost — 120 food, 60 wood, 100 iron
- Base training time — 30 minutes
- Food upkeep — 2 per production hour

Light cavalry requires a trained horse, weapons, tack, and moderate armor.

#### Heavy Cavalry

- Cost — 220 food, 80 wood, 300 iron
- Base training time — 60 minutes
- Food upkeep — 4 per production hour

Heavy cavalry is deliberately iron-intensive because it requires heavy armor for the rider, substantial horse armor, weapons, and reinforced tack.

### Siege Workshop Units

#### Ram

- Cost — 100 food, 350 wood, 150 iron
- Base training time — 90 minutes
- Food upkeep — 5 per production hour

Rams use large timber frames with iron heads, bracing, fittings, and tools. Their food cost and upkeep represent the operating crew.

#### Catapult

- Cost — 100 food, 500 wood, 300 stone, 250 iron
- Base training time — 120 minutes
- Food upkeep — 8 per production hour

Catapults require more timber and iron than rams because of their frame, throwing mechanism, reinforcement, ammunition handling equipment, and larger specialist crew. Stone represents the counterweight and initial projectile supply.

### Noble

- Bound gold — 10,000
- Base training time — 24 production hours
- Food upkeep — 10 per production hour

Nobles are not ordinary recruited troops. Their defining cost is the finite gold bound to them for their entire lifetime; any additional material recruitment cost remains open.

## Provisional Headquarters Progression

Current defined progression:

- Tier 1 is the base tier.
- Tiers 2 through 5 each grant additional workers.
- Future branch upgrades may add economic or military choices without preventing players from returning for upgrades they initially skipped.

The exact worker grants and future branch bonuses remain open. Progression should be tested against early-game pacing, economy growth, military timing, and conquest pacing.

## Open Questions

- Should the building be named Headquarters, Town Hall, or civilization-specific names?
- What worker grant should each Headquarters or Town Hall tier provide?
- Should any non-Headquarters development milestones grant workers later?
- What economic and military branch upgrades should be added later?
- Is Wall plus Watchtower enough defensive infrastructure?
- Should a Guardhouse exist later, and if so, should it be UI/support-focused rather than a raw combat bonus?
