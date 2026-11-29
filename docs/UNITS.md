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

A unit has one current order. The order is an attack, a support, or a retreat.

The owner gives one order while the unit is stationed in their own settlement or in any other player's settlement. The order is support or attack, the settlement it goes to, and a return settlement. The return defaults to the settlement the unit is leaving when the owner still owns it. Otherwise it defaults to the settlement the unit last left, if the owner still owns that one. The owner can choose another settlement they own. An operation, later, is a group of attack orders timed to arrive together. Operations are not part of this ruleset yet.

A support order stations the unit at the destination. When the host sends the unit back, it travels to the order's return settlement. If that settlement is no longer theirs, it goes to the settlement it left, or to another settlement they still own. The receiving player accepts before the unit is allowed to stand there. Standing in the owner's own settlement does not need acceptance.

An attack order can target any settlement, including one the owner already owns. The owner may attack a settlement where a different unit of theirs is already standing. The stationed unit then fights for that settlement. A unit does not attack the settlement it is currently standing in.

A retreat, while the unit is still travelling, sends it to one of the owner's settlements or to any other player's settlement. Another player's settlement accepts the unit the same way support does. The point of no return is later. Until then, a travelling unit can still be turned around.

## Combat

Troops stationed in a settlement fight for that settlement, whoever owns the unit. The owner can set the unit to retreat when an attack arrives at the settlement it is standing in. That retreat happens before the fight. The unit goes to its return settlement and does not join the defense. The owner cannot turn this on while the unit is already standing at its return settlement. A unit with no chosen return uses the settlement it is standing in, when the owner still owns it. If a retreat has nowhere to go, the unit stays and fights. The host can see this setting. It stays off unless the owner turns it on.

The owner can still order the unit to leave. The host cannot stop that order.

A conquest attack includes a noble. If that attack captures the settlement, the unit that captured it stays stationed there. It remains the attacker's unit and keeps its own food supply. It does not join the local garrison. Capturing a settlement the attacker already owns does not change the owner. The unit still ends that attack stationed there.

If the attack does not conquer, and the unit still has troops, those troops go to the order's return settlement.

A unit on the defeated side is wiped out with that side. If an attacking unit is defeated, its remaining food supply is given to the defender.

If the attacker wins, the surviving troops take enough of the defender's food for the return journey. If the defender does not have that much food, the unit may start starving on the way back. The attacker chooses how much food to give the unit before it leaves: enough for the journey there and back, only enough for the journey there, or any amount between those. That choice is the balance of risk.

## Dissolve

Dissolve is available while the unit is stationed in a settlement owned by the same player. The owner chooses which troops dissolve and how much of the food supply goes with them. A noble is transferred the same way as any other troop.

Those troops join that settlement's garrison. Food given to the settlement stops at the granary's capacity. A unit standing in another player's settlement cannot dissolve there.

Dissolving into another unit adds those troops and that food to the target unit. The target unit must be stationed. If someone else owns the target unit, that owner accepts, and the troops then belong to that unit. This is how a stationed unit is reinforced.

A unit with no troops left is removed.

## After the MVP

An owner can create a new unit out of an existing unit, choosing which troops and how much food the new unit takes with it.

An owner can merge one unit into another. The merged unit's troops and food join the target unit, and the merged unit is removed. If the merged unit belongs to someone else, that owner receives a request and the merge happens only if they accept.
