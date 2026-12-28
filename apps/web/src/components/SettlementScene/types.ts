import type { Settlement } from '@game/contracts';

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
