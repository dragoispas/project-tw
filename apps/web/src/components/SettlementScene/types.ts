import type { Settlement } from '@game/contracts';

import { buildingLevels } from '@/pieces';

export type SettlementBuilding = (typeof buildingLevels)[number][0];

export type SettlementSceneProps = {
  settlement: Settlement;
  selected: SettlementBuilding | null;
  onSelect: (kind: SettlementBuilding) => void;
};
