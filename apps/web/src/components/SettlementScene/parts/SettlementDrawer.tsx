import { Box, Sprite, Stack } from "@atoms";

import { drawerClasses, drawerScrollClasses } from "../styles";
import type { SettlementDrawerProps } from "../types";

import { DrawerBuildings } from "./DrawerBuildings";
import { DrawerRecruitment } from "./DrawerRecruitment";
import { DrawerUnits } from "./DrawerUnits";
import { DrawerVillagers } from "./DrawerVillagers";

export function SettlementDrawer({
  settlement,
  section,
}: SettlementDrawerProps) {
  return (
    <Box
      as="aside"
      surface="custom"
      aria-label={`${settlement.name} details`}
      className={drawerClasses}
    >
      <Sprite
        src="asset:frames:corner-simple"
        alt=""
        layout="none"
        className="pointer-events-none absolute -top-1 -left-1 z-10 w-5"
      />

      <Box padding="md" className={drawerScrollClasses}>
        <Stack key={section} gap="md">
          {section === "overview" && <DrawerVillagers settlement={settlement} />}
          {section === "construction" && (
            <DrawerBuildings settlement={settlement} />
          )}
          {section === "recruitment" && (
            <DrawerRecruitment settlement={settlement} />
          )}
          {section === "units" && <DrawerUnits settlement={settlement} />}
        </Stack>
      </Box>

      <Sprite
        src="asset:frames:corner-simple"
        alt=""
        layout="none"
        className="pointer-events-none absolute -bottom-1 -left-1 z-10 w-5 rotate-270"
      />
    </Box>
  );
}
