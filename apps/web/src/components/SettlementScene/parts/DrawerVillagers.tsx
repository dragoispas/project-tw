import { Divider, IconButton, Stack, Text } from "@atoms";
import {
  IconBlocks,
  IconBowl,
  IconMeat,
  IconMinus,
  IconPlus,
  IconWood,
  type Icon,
} from "@tabler/icons-react";

import { useGame } from "@/game";
import { villagerJobs } from "@/pieces";

import type { SettlementSceneProps } from "../types";

const villagerJobIcons: Record<(typeof villagerJobs)[number][0], Icon> = {
  food: IconMeat,
  wood: IconWood,
  stone: IconBlocks,
  iron: IconBowl,
};

export function DrawerVillagers({ settlement }: SettlementSceneProps) {
  const game = useGame();
  const world = game.world;
  if (!world) return null;

  return (
    <Stack
      as="section"
      gap="xs"
      className="flex flex-col gap-2"
      aria-labelledby="drawer-villagers"
    >
      <Text as="h2" variant="h5" id="drawer-villagers">
        Villagers Overview
      </Text>
      <Text>Villagers: {settlement.villagers.total}</Text>
      <Text>Free villagers: {settlement.villagers.free}</Text>

      <Divider variant="simple" dir="horizontal" className="my-2" />

      {villagerJobs.map(([job, label]) => {
        const JobIcon = villagerJobIcons[job];

        return (
          <Stack
            key={job}
            direction="row"
            align="center"
            gap="xs"
            justify="between"
            className="w-full py-2 px-2 shadow-inset-panel"
          >
            <Stack direction="row" align="center" gap="xs">
              <JobIcon size={16} aria-hidden="true" />
              <Text>
                {label} villagers: {settlement.villagers[job]}
              </Text>
            </Stack>

            <Stack direction="row" align="center" gap="xs">
              <IconButton
                size="xs"
                variant="outline"
                color="primary"
                label={`Remove a ${label.toLowerCase()} villager`}
                icon={<IconMinus />}
                onClick={() => game.moveVillager(world.id, settlement, job, -1)}
              />
              <IconButton
                size="xs"
                variant="outline"
                color="primary"
                label={`Add a ${label.toLowerCase()} villager`}
                icon={<IconPlus />}
                onClick={() => game.moveVillager(world.id, settlement, job, 1)}
              />
            </Stack>
          </Stack>
        );
      })}
    </Stack>
  );
}
