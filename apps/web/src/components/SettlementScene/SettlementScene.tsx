import { useState } from "react";
import { Box } from "@atoms";

import { SettlementDrawer } from "./parts/SettlementDrawer";
import { VillageStage } from "./parts/VillageStage";
import { sceneClasses } from "./styles";
import type { SettlementDrawerSection, SettlementSceneProps } from "./types";

export function SettlementScene({ settlement }: SettlementSceneProps) {
  const [section, setSection] = useState<SettlementDrawerSection>("overview");

  return (
    <Box className={sceneClasses}>
      <VillageStage
        settlement={settlement}
        section={section}
        onSectionChange={setSection}
      />
      <SettlementDrawer settlement={settlement} section={section} />
    </Box>
  );
}
