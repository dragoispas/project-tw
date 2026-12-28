import { Divider, Stack, Text, Tooltip } from "@atoms";
import type { Icon } from "@tabler/icons-react";

export type TroopUnitCount = {
  id: string;
  name: string;
  count: number;
  hosted: boolean;
};

type TroopAmountProps = {
  label: string;
  amount: number;
  garrison: number;
  units: TroopUnitCount[];
  icon: Icon;
};

export function TroopAmount({
  label,
  amount,
  garrison,
  units,
  icon: Icon,
}: TroopAmountProps) {
  return (
    <Tooltip>
      <Tooltip.Trigger>
        <Stack
          as="button"
          direction="row"
          gap="xs"
          align="center"
          justify="center"
          data-slot="button"
          className="border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`${label}: ${amount}`}
        >
          <Icon size={14} />
          <Text as="span" className="text-pine-foreground">
            {amount}
          </Text>
        </Stack>
      </Tooltip.Trigger>
      <Tooltip.Content side="top">
        <Stack gap="xs">
          <Text variant="bodySm">{label}</Text>
          <Divider />
          <BreakdownRow label="Garrison" value={garrison} />
          {units.map((unit) => (
            <BreakdownRow
              key={unit.id}
              label={unit.hosted ? `${unit.name} (hosted)` : unit.name}
              value={unit.count}
            />
          ))}
          <BreakdownRow label="Total" value={amount} />
        </Stack>
      </Tooltip.Content>
    </Tooltip>
  );
}

function BreakdownRow({ label, value }: { label: string; value: number }) {
  return (
    <Stack direction="row" gap="md" align="center" justify="between">
      <Text variant="caption">{label}</Text>
      <Text variant="caption">{value}</Text>
    </Stack>
  );
}
