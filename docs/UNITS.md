# Units

A unit is a formation of troops the player commands. It is its own entity. It is not a settlement and it is not stored as one.

A unit has an owner, a stack of troops, a food supply, and either a station or one current trip. Anyone who can see it stationed can send it food. It has no villagers, buildings, or production.

The settlement garrison is the pool of troops that are not in a unit. Units are the only troops that move. Creating a unit takes the chosen troops out of that garrison. Dissolving a unit puts troops back.

Any player can host a unit. An alliance is not required.

## Creation

The owner creates a unit at one of their own settlements and assigns it a food supply from that settlement.

From then on the unit is independent. The owner commands it. It is no longer part of the local garrison.

The owner can rename the unit. Wherever it is shown, it is identified by that name and the owner's name.

## Food

The unit carries its own food supply. On the road, and while it is stationed and not housed, it eats from that supply at the same upkeep those troops would cost in a garrison. The supply has a ceiling: enough for a trip and a bounded stay, not a permanent army. One shipment can refill it up to that ceiling and no further.

Housing is a toggle. While it is on, the supply is sealed and the settlement granary pays the upkeep instead. At the owner's own settlement, the owner can turn housing on. At another player's settlement, only that settlement's owner can. Before it turns on, they see the new food per hour and the time until the granary is empty. While housing is on, the settlement owner and the unit owner both see that warning.

The moment the unit marches, housing ends and the supply starts draining again. Sending a unit out does not leave a stretch of road where nobody pays.

Anyone who can see the unit stationed can send it food, the same way they can send food to a settlement. That shipment fills the supply. It is not taken from the host granary by the housing toggle. The host agreed to pay upkeep, not to load the supply the unit will leave with. The shipment does not follow a unit that has already left. If the unit is still there when the food arrives, it is added to the supply. If the unit has left, the food arrives at that settlement.

Starvation starts when the food actually being eaten hits 0: the granary while the unit is housed, the supply otherwise. The detailed starvation rules are still in progress. Both the settlement owner and the unit owner see a clear warning before it starts. Nobody chooses which troops starve.

## Orders

A unit has one current order. The order is support, or a retreat of a trip already on the road.

The owner gives support while the unit is stationed in their own settlement or in any other player's settlement. The order names the settlement it goes to and a return settlement. The return defaults to the settlement the unit is leaving when the owner still owns it. Otherwise it defaults to the settlement the unit last left, if the owner still owns that one. The owner can choose another settlement they own.

A support order stations the unit at the destination. When the host sends the unit back, it travels to the order's return settlement. If that settlement is no longer theirs, it goes to the settlement it left, or to another settlement they still own.

A retreat, while the unit is still travelling, sends it back toward the settlement that leg left.

## Dissolve

Dissolve is available while the unit is stationed in a settlement owned by the same player. The owner chooses which troops dissolve and how much of the food supply goes with them.

Those troops join that settlement's garrison. Food given to the settlement stops at the granary's capacity. A unit standing in another player's settlement cannot dissolve there.

A unit with no troops left is removed.

## After the MVP

An owner can create a new unit out of an existing unit, choosing which troops and how much food the new unit takes with it.

An owner can merge one unit into another. The merged unit's troops and food join the target unit, and the merged unit is removed. If the merged unit belongs to someone else, that owner receives a request and the merge happens only if they accept.
