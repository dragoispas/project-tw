import {
  IconAxe,
  IconBow,
  IconBuildingCastle,
  IconBuildingCottage,
  IconBuildingWarehouse,
  IconCrane,
  IconHorse,
  IconMountain,
  IconPick,
  IconSword,
  IconWheat,
} from "@tabler/icons-react";
import type { ComponentType } from "react";

import type { SettlementBuilding } from "./types";

type IconProps = { className?: string };

/** Stand-in until that building has artwork of its own. */
export const buildingIcons: Record<
  SettlementBuilding,
  ComponentType<IconProps>
> = {
  headquarters: IconBuildingCastle,
  lumber: IconAxe,
  ironMine: IconPick,
  quarry: IconMountain,
  farm: IconWheat,
  warehouse: IconBuildingWarehouse,
  granary: IconBuildingCottage,
  barracks: IconSword,
  archeryRange: IconBow,
  stable: IconHorse,
  siegeWorkshop: IconCrane,
};
