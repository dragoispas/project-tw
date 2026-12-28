import type { TroopKind, VillagerJob } from "@game/contracts";
import {
  IconBlocks,
  IconBow,
  IconBowl,
  IconChessKnight,
  IconHammer,
  IconHorse,
  IconMeat,
  IconMeteor,
  IconShield,
  IconSword,
  IconWood,
  type Icon,
} from "@tabler/icons-react";

export const villageResources: {
  resource: VillagerJob;
  label: string;
  icon: Icon;
}[] = [
  { resource: "food", label: "Food", icon: IconMeat },
  { resource: "wood", label: "Wood", icon: IconWood },
  { resource: "stone", label: "Stone", icon: IconBlocks },
  { resource: "iron", label: "Iron", icon: IconBowl },
];

export const villageTroops: {
  kind: TroopKind;
  icon: Icon;
}[] = [
  { kind: "spearman", icon: IconShield },
  { kind: "swordsman", icon: IconSword },
  { kind: "archer", icon: IconBow },
  { kind: "lightCavalry", icon: IconHorse },
  { kind: "heavyCavalry", icon: IconChessKnight },
  { kind: "ram", icon: IconHammer },
  { kind: "catapult", icon: IconMeteor },
];
