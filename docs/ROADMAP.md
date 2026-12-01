# Development stages

Each stage ends with a usable UI, the database changes it needs, and the API those screens call. Anything not stated here is TBD.

## Milestone 1 — Map, development, and army

### Development
#### Buildings
- Headquarters (produces permanent workers/villagers on level up)
- Farm (produces food, efficiency increase on leveled up) 
- Lumber, Quarry, Iron mine (produce wood, stone, iron respectively, efficiency increase on leveled up)
  - produce only while villagers are assigned to them
- Granary, Warehouse (store food, resources respectively, capacity increase on level up)
- Barracks, Archery range, Stables, Siege workshop (produce troops, production speed increase on level up)

<span style="opacity: 0.45">(To be added later: wall, watchtower, noble house, gold mine)</span>
#### Leveling up buildings
- An upgrade costs resources and villager-hours. More villagers on it finish it sooner.


### Army
#### Troops 
- Spearman, swordsman, archer, light cavalry, heavy cavalry, ram, catapult. 
- Recruitment time, cost, speed, and food requirement only. 


<span style="opacity: 0.45">(To be added later: combat stats, starvation)</span>

#### Units / Regiments 
- A player groups troops into a unit. 
- The unit has its own food supply. 
- The host can give it more food, or house it so it does not eat that supply. 
- The owner can dissolve it into a settlement they own. 
- It has a default return settlement, which can be changed. 
- It can be sent to any other settlement from wherever it is standing. 
- The only order is support. Travel time uses the placeholder hex distance.

### Map
- Hex format
- Simple algorythm for placing new players on empty hexes around existing players.

<span style="opacity: 0.45">(To be added later: final world generation algorythm, neutral settlements, terrain and pathfinding around obstacles, buildable roads on hexes)</span>



### Done when

- UI: settlement development, recruitment, and sending a unit on support are in. The map screen is still the placeholder.
- Database: buildings, villagers, resources, recruitment, units, and trips are in. The hex layout is the placeholder.
- API: build, assign villagers, recruit, create and command a unit, and read the placeholder map.

## Milestone 2 — Combat

### Development
#### Buildings
- Watchtower (incoming attack detection), wall.

### Army
#### Troops
- Combat stats.

#### Units
- Attack order.

### Combat
- The fight takes time, based on army size and wall level.
- It is fought in rounds.
- Troops can join while it is still going.
- How the rounds work is TBD.
- It needs a strategic choice without round-by-round control.

### Done when

- UI: incoming attack visible without a reload, attack order, battle report.
- Database: combat stats, watchtower, wall, battle result.
- API: attack command, incoming attacks, report.

## Milestone 3 — Conquest

### Nobles
- How a noble is produced is TBD.
- The noble then counts in the fight.

### Ownership
- A settlement can change owner.
- Every case that follows is in scope: troops, units, trips, and the return settlement.
- The full list of cases is TBD until named.

### UI
- A player with more than one settlement can manage each of them.

### Done when

- UI: multi-settlement management, and a clear result when a settlement changes hands.
- Database: owner changes and what happens to the things listed above.
- API: conquest result and reading every settlement the player owns.

## Milestone 4 — Operations

### Operations
- Several players send units into the same attack so they arrive together.
- How "together" is measured is TBD.

### Done when

- UI: create or join an operation, and see who is in it.
- Database: an operation and the units attached to it.
- API: create, join, and read an operation.
