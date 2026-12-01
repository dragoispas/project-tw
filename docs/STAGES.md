# Development stages

Each stage ends with a usable UI, the database changes it needs, and the API those screens call. Anything not stated here is TBD.

## Stage 1 — Map, development, and troop movement

Built. Buildings, recruitment, food, housing, dissolve, return settlement, and support are in the game. Attack, combat, and reports are not. The map is player settlements on hexes, at least 2 hexes apart, with no neutrals. Travel time is the hex distance. Pathfinding around obstacles is not in this stage.

**Buildings.** Headquarters (a set number of villagers per level), resource buildings, barracks, archery range, stables, siege workshop, granary, warehouse.

**Troops.** Spearman, swordsman, archer, light cavalry, heavy cavalry, ram, catapult. Recruitment time, cost, speed, and food requirement only. No combat stats.

**Map.** Hex tiles. Player settlements only, at least 2 hexes apart, never on the same hex. No neutrals. Travel uses the hex distance. Pathfinding around obstacles is out.

**Units.** A player groups troops into a unit. The unit has its own food supply. The host can give it more food, or house it so it does not eat that supply. The owner can dissolve it into a settlement they own. It has a default return settlement, which can be changed. It can be sent to any other settlement from wherever it is standing. The only order is support.

**Done when.**

- UI: settlement development, recruitment, the hex map, and sending a unit on support.
- Database: buildings, villagers, resources, recruitment, hex map, units, trips.
- API: build, assign villagers, recruit, create and command a unit, read the map.

## Stage 2 — Combat

**Buildings.** Watchtower (incoming attack detection), wall.

**Troops.** Combat stats.

**Units.** Attack order.

**Combat.** The fight takes time, based on army size and wall level. It is fought in rounds. Troops can join while it is still going. How the rounds work is TBD. It needs a strategic choice without round-by-round control.

**Done when.**

- UI: incoming attack visible without a reload, attack order, battle report.
- Database: combat stats, watchtower, wall, battle result.
- API: attack command, incoming attacks, report.

## Stage 3 — Conquest

**Nobles.** How a noble is produced is TBD. The noble then counts in the fight.

**Ownership.** A settlement can change owner. Every case that follows is in scope: troops, units, trips, and the return settlement. The full list of cases is TBD until named.

**UI.** A player with more than one settlement can manage each of them.

**Done when.**

- UI: multi-settlement management, and a clear result when a settlement changes hands.
- Database: owner changes and what happens to the things listed above.
- API: conquest result and reading every settlement the player owns.

## Stage 4 — Operations

Several players send units into the same attack so they arrive together. How "together" is measured is TBD.

**Done when.**

- UI: create or join an operation, and see who is in it.
- Database: an operation and the units attached to it.
- API: create, join, and read an operation.
