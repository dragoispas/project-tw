import { useState } from "react";
import { Box } from "@atoms";

import { SettlementDrawer } from "./parts/SettlementDrawer";
import { VillageStage } from "./parts/VillageStage";
import type { SettlementDrawerSection, SettlementSceneProps } from "./types";

export function SettlementScene({ settlement }: SettlementSceneProps) {
  const [section, setSection] = useState<SettlementDrawerSection>("overview");

  return (
    <Box className="flex h-full min-h-0 overflow-clip">
      <VillageStage
        settlement={settlement}
        section={section}
        onSectionChange={setSection}
      />
      <SettlementDrawer settlement={settlement} section={section} />
    </Box>
  );
}
