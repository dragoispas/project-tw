import {
  IconBlocks,
  IconBowl,
  IconMeat,
  IconWood,
  type Icon,
} from "@tabler/icons-react";

import { villagerJobs } from "@/pieces";

export const villagerJobIcons: Record<(typeof villagerJobs)[number][0], Icon> = {
  food: IconMeat,
  wood: IconWood,
  stone: IconBlocks,
  iron: IconBowl,
};
