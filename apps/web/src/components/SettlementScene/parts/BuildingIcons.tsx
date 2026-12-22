import { Box, IconButton, Stack, Tooltip } from "@atoms";

import { buildingLevels } from "@/pieces";

import { buildingIcons } from "../placeholders";
import type { SettlementSceneProps } from "../types";

export function BuildingIcons({ settlement }: SettlementSceneProps) {
  return (
    <Box className="absolute inset-y-0 left-3 z-10 flex justify-center">
      <Stack gap="xs" wrap justify="center">
        {buildingLevels.map(([kind, label]) => {
          const Icon = buildingIcons[kind];
          const constructing = settlement.projects.some(
            (project) => project.kind === kind,
          );
          const name = constructing
            ? `${label}, level ${settlement.buildings[kind]}, under construction`
            : `${label}, level ${settlement.buildings[kind]}`;

          return (
            <Tooltip key={kind}>
              <Tooltip.Trigger>
                <IconButton
                  label={name}
                  icon={<Icon />}
                  variant="filled"
                  color="secondary"
                />
              </Tooltip.Trigger>
              <Tooltip.Content side="right">{name}</Tooltip.Content>
            </Tooltip>
          );
        })}
      </Stack>
    </Box>
  );
}
