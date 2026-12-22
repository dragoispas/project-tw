import { Box, IconButton, Stack, Tooltip } from "@atoms";
import {
  IconFlag,
  IconHammer,
  IconSword,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";

import type { SettlementDrawerSection, VillageStageProps } from "../types";

const sections: {
  id: SettlementDrawerSection;
  label: string;
  icon: Icon;
}[] = [
  { id: "overview", label: "Overview", icon: IconUsers },
  { id: "construction", label: "Construction", icon: IconHammer },
  { id: "recruitment", label: "Recruitment", icon: IconSword },
  { id: "units", label: "Units", icon: IconFlag },
];

export function SectionIcons({
  section,
  onSectionChange,
}: Pick<VillageStageProps, "section" | "onSectionChange">) {
  return (
    <Box className="absolute top-3 right-3 z-10 flex justify-center">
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
