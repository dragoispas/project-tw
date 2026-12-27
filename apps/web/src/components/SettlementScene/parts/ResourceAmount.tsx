import type { ReactNode } from "react";

import { Stack, Text, Tooltip } from "@atoms";
import type { Icon } from "@tabler/icons-react";

type ResourceAmountProps = {
  label: string;
  amount: number;
  capacity: number;
  villagers: number;
  perHour: number;
  icon: Icon;
  details?: ReactNode;
};

export function ResourceAmount({
  label,
  amount,
  capacity,
  villagers,
  perHour,
  icon: Icon,
  details,
}: ResourceAmountProps) {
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
      <Tooltip.Content side="bottom">
        <Stack gap="xs">
          <Text variant="bodySm">
            {villagers} {villagers === 1 ? "villager" : "villagers"} assigned
          </Text>
          <Text variant="bodySm">{signedAmount(perHour)} per hour</Text>
          <Text variant="bodySm">
            Capacity: {amount} / {capacity}
          </Text>
          {details}
        </Stack>
      </Tooltip.Content>
    </Tooltip>
  );
}

function signedAmount(value: number) {
  return value > 0 ? `+${value}` : `${value}`;
}
