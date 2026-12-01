# Gameplay state machines

The transitions the server runs now. Each command is one database transaction. A settlement read applies due time first: construction, arrivals, unhoused supply, resources, then recruitment. A unit read resolves arrivals and drains unhoused supply only.

## Time

The server uses PostgreSQL `now()`. There is no scheduled-action table and no worker claim. World speed multiplies production, construction, recruitment, upkeep, and travel. It does not reorder events.

## Resources

Accrued when a settlement is read.

- Food comes from villagers assigned to food, times the farm's output, minus villager upkeep, garrison upkeep, and housed-unit upkeep.
- Wood, stone, and iron come from villagers assigned to that resource, times the matching building's output.
- Food stops at the granary and cannot go below 0. Wood, stone, and iron stop at the warehouse.
- Villagers are not removed when food runs out.
- A villager is on one job or on one construction project. The assigned counts cannot pass the settlement's villagers.

## Construction

A player can start the next level of a stage 1 building: headquarters, warehouse, granary, farm, lumber, quarry, iron mine, barracks, archery range, stable, or siege workshop.

- The cost in wood, stone, and iron is spent when the project starts.
- Status is `building` while at least one villager is assigned, and `paused` at zero. Progress is kept.
- Completed worker-hours increase by assigned villagers times elapsed hours times construction speed.
- Finishing raises that building by one level. A headquarters level also grants its villagers.
- Cancelling returns a share of the spent resources. The share falls as the project progresses, and does not fall below half.
- A building has one active project.

## Recruitment

Each military building has its own queue. States are `queued` and `training`.

- The troop's food, wood, stone, and iron are spent when the order is accepted.
- The first order for that building is `training`. Later orders are `queued`.
- The stored training time is the troop's base minutes divided by the building's recruitment speed. Elapsed minutes then move at the world speed.
- Finishing adds the troop to the garrison and starts the next queued order.

## Units

A unit is stationed or travelling. It belongs to one player.

- Creating it takes troops from the garrison and food from the granary. The name is 1 to 40 characters.
- Supply moves food from the granary onto the unit. Only the owner of the settlement where it stands can do this.
- Housing makes that settlement pay the unit's upkeep and seals the unit's own supply. Clearing housing puts the unit back on its own supply.
- Dissolving returns chosen troops to the garrison and chosen food to the granary, up to granary capacity. An empty unit is removed.
- The only order is support. The stored order kind is `march`. The destination is another settlement. The return settlement is one the owner holds, or the default: the settlement being left when the owner holds it, otherwise the settlement last left, otherwise another owned settlement that is not the target.
- Travel minutes are the hex distance times the slowest troop's minutes per hex, divided by world speed, rounded up, and at least 1.
- Retreat turns a travelling unit back toward the settlement that leg left.
- Dismiss is used by the owner of the settlement where a foreign unit stands. The unit leaves for its return settlement.
- A due arrival stations the unit, clears the trip, and sets housed to false. Supply for the trip is drained first. Standing unhoused units then lose supply for the time since their last update.

## Map placeholder

Ensuring a settlement deletes unowned settlements and assigns new hexes to owned ones, in the order they were created. The first settlement is `(0, 0)`. Each later one takes the first hex at distance 2 or more from every owned settlement. `x` and `y` are axial coordinates. Map distance is that same hex distance.
