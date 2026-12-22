import { Button, Stack, Text } from '@atoms';

import { useGame } from '@/game';
import { villagerJobs } from '@/pieces';

import { drawerSectionClasses } from '../styles';
import type { SettlementSceneProps } from '../types';

export function DrawerVillagers({ settlement }: SettlementSceneProps) {
  const game = useGame();
  const world = game.world;
  if (!world) return null;

  return (
    <Stack as='section' gap='xs' className={drawerSectionClasses} aria-labelledby='drawer-villagers'>
      <Text as='h2' variant='h5' id='drawer-villagers'>
        Overview
      </Text>
      <Text>Free villagers: {settlement.villagers.free}</Text>
      {villagerJobs.map(([job, label]) => (
        <Stack key={job} direction='row' align='center' gap='xs'>
          <Button
            type='button'
            size='sm'
            variant='outline'
            aria-label={`Remove a ${label.toLowerCase()} villager`}
            onClick={() => game.moveVillager(world.id, settlement, job, -1)}
          >
            -
          </Button>
          <Text>
            {label} villagers: {settlement.villagers[job]}
          </Text>
          <Button
            type='button'
            size='sm'
            variant='outline'
            aria-label={`Add a ${label.toLowerCase()} villager`}
            onClick={() => game.moveVillager(world.id, settlement, job, 1)}
          >
            +
          </Button>
        </Stack>
      ))}
    </Stack>
  );
}
