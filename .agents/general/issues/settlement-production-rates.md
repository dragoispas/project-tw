# Settlement production rates

The `Settlement` contract in [`packages/contracts/src/index.ts`](../../../packages/contracts/src/index.ts) stores hourly resource rates in three different shapes. That split is still in the code. Do not add more one-off rate fields beside it.

## What the contract does now

Stored balances sit on the settlement as `food`, `wood`, `stone`, and `iron`.

Hourly rates do not follow that pattern:

| Field                  | What it holds                                                                                |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `productionPerHour`    | Gross output for `wood`, `stone`, and `iron` only. Each value is a bare number               |
| `foodPerHour`          | Net food change per hour. Farm output minus villager, garrison, and housed-unit upkeep       |
| `foodPerHourBreakdown` | The parts of that food net: farm production, villager upkeep, garrison upkeep, housed upkeep |

[`listSettlements`](../../../apps/server/src/settlements.ts) computes all three. The web app reads them as they are. Food is a special case in [`VillageStage`](../../../apps/web/src/components/SettlementScene/parts/VillageStage.tsx), [`FoodResourceDetails`](../../../apps/web/src/components/SettlementScene/parts/FoodResourceDetails.tsx), [`DrawerResources`](../../../apps/web/src/components/SettlementScene/parts/DrawerResources.tsx), [`SettlementLegacy`](../../../apps/web/src/pages/Settlement/SettlementLegacy.tsx), and [`granaryRunsOut`](../../../apps/web/src/pieces.tsx).

## Why this does not scale

A resource rate is not one number. Food already needs raw production, net change, and a breakdown. Wood, stone, and iron currently expose only gross output. The next resource, or the next tooltip, would need another top-level field and another UI branch.

`productionPerHour` should be the one place for every resource rate. Each resource entry should be able to carry the same kinds of values, such as raw output, net change, and a breakdown. Food should live in that map with the other resources.

Until that rework happens, leave the current fields in place. Do not grow `foodPerHour`, `foodPerHourBreakdown`, or a second production map.
