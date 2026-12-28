import {
  IconFlag,
  IconHammer,
  IconSword,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";

import type { SettlementDrawerSection } from "../types";

export const sections: {
  id: SettlementDrawerSection;
  label: string;
  icon: Icon;
}[] = [
  { id: "overview", label: "Overview", icon: IconUsers },
  { id: "construction", label: "Construction", icon: IconHammer },
  { id: "recruitment", label: "Recruitment", icon: IconSword },
  { id: "units", label: "Units", icon: IconFlag },
];
