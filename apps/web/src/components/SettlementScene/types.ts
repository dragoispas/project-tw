import type { Settlement } from '@game/contracts';

import { buildingLevels } from '@/pieces';

export type SettlementBuilding = (typeof buildingLevels)[number][0];

export type SettlementDrawerSection =
  | 'overview'
  | 'construction'
  | 'recruitment'
  | 'units';

export type SettlementSceneProps = {
  settlement: Settlement;
};

export type VillageStageProps = SettlementSceneProps & {
  section: SettlementDrawerSection;
  onSectionChange: (section: SettlementDrawerSection) => void;
};

export type SettlementDrawerProps = SettlementSceneProps & {
  section: SettlementDrawerSection;
};
