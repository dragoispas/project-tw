import { Divider, Stack, Text } from "@atoms";
import type { Settlement } from "@game/contracts";

import { granaryRunsOut } from "@/pieces";

export function FoodResourceDetails({
  settlement,
}: {
  settlement: Settlement;
}) {
  const breakdown = settlement.foodPerHourBreakdown;

  return (
    <Stack gap="xs">
      <Divider />
      <Text variant="caption" color="muted">
        Breakdown
      </Text>
      <BreakdownRow label="Farm production" value={breakdown.farmProduction} />
      <BreakdownRow label="Villager upkeep" value={-breakdown.villagerUpkeep} />
      <BreakdownRow label="Garrison upkeep" value={-breakdown.garrisonUpkeep} />
      <BreakdownRow label="Housed units" value={-breakdown.housedUpkeep} />
      <BreakdownRow label="Net food per hour" value={settlement.foodPerHour} />
      <Text variant="caption">
        {granaryRunsOut(settlement.food, settlement.foodPerHour)}
      </Text>
    </Stack>
  );
}

function BreakdownRow({ label, value }: { label: string; value: number }) {
  return (
    <Stack direction="row" gap="md" align="center" justify="between">
      <Text variant="caption">{label}</Text>
      <Text variant="caption">{signedAmount(value)}</Text>
    </Stack>
  );
}

function signedAmount(value: number) {
  return value > 0 ? `+${value}` : `${value}`;
}
