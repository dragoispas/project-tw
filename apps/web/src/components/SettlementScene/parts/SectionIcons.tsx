import { Box, IconButton, Stack, Tooltip } from "@atoms";

import { sections } from "../constants";
import type { VillageStageProps } from "../types";

export function SectionIcons({
  section,
  onSectionChange,
}: Pick<VillageStageProps, "section" | "onSectionChange">) {
  return (
    // TODO: Fix z-index issue with inset-y-0 which causes the section to prevent clicks from going through to underlying elements in case of overlap
    <Box className="absolute inset-y-0 right-3 z-10 flex justify-center">
      <Stack gap="xs" wrap justify="center">
        {sections.map(({ id, label, icon: Icon }) => {
          const selected = section === id;

          return (
            <Tooltip key={id}>
              <Tooltip.Trigger>
                <IconButton
                  label={label}
                  icon={<Icon />}
                  variant="filled"
                  color={selected ? "primary" : "secondary"}
                  onClick={() => onSectionChange(id)}
                />
              </Tooltip.Trigger>
              <Tooltip.Content side="left">{label}</Tooltip.Content>
            </Tooltip>
          );
        })}
      </Stack>
    </Box>
  );
}
