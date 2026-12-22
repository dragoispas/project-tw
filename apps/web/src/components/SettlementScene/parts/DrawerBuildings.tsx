import { Button, Stack, Text, Tooltip } from '@atoms';

import { useGame } from '@/game';
import {
  benefitText,
  buildingLevels,
  completionText,
} from '@/pieces';

import { drawerSectionClasses } from '../styles';
import type { SettlementSceneProps } from '../types';

export function DrawerBuildings({ settlement }: SettlementSceneProps) {
  const game = useGame();
  const world = game.world;
  if (!world) return null;

  return (
    <Stack as='section' gap='md' className={drawerSectionClasses} aria-labelledby='drawer-buildings'>
      <Text as='h2' variant='h5' id='drawer-buildings'>
        Construction
      </Text>
      {buildingLevels.map(([kind, label]) => {
        const project = settlement.projects.find((item) => item.kind === kind);
        const cost = settlement.upgradeCosts[kind];
        const nextBenefit = benefitText(settlement.nextBenefits[kind]);
        const name = `${label} ${settlement.buildings[kind]}`;

        return (
          <Stack key={kind} gap='xs'>
            <Stack direction='row' align='center' gap='sm' wrap>
              {nextBenefit ? (
                <Tooltip>
                  <Tooltip.Trigger>
                    <Button variant='text' color='secondary' size='sm'>
                      {name}
                    </Button>
                  </Tooltip.Trigger>
                  <Tooltip.Content>Next: {nextBenefit}</Tooltip.Content>
                </Tooltip>
              ) : (
                <Text as='h3' variant='h6'>
                  {name}
                </Text>
              )}
              {cost && (
                <Text variant='bodySm' color='muted'>
                  {cost.wood} wood, {cost.stone} stone, {cost.iron} iron,{' '}
                  {cost.workerHours} worker-hours
                </Text>
              )}
            </Stack>
            {cost && !project && (
              <Button
                type='button'
                size='sm'
                className='w-fit'
                onClick={() => game.startProject(world.id, settlement.id, kind)}
              >
                Upgrade
              </Button>
            )}
            {project && (
              <Stack direction='row' align='center' gap='xs' wrap>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  aria-label={`Remove a worker from ${label}`}
                  onClick={() =>
                    game.changeConstructionWorkers(
                      world.id,
                      settlement,
                      project.id,
                      -1,
                    )
                  }
                >
                  -
                </Button>
                <Text>{project.assignedWorkers}</Text>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  aria-label={`Add a worker to ${label}`}
                  onClick={() =>
                    game.changeConstructionWorkers(
                      world.id,
                      settlement,
                      project.id,
                      1,
                    )
                  }
                >
                  +
                </Button>
                <Text variant='bodySm'>
                  {completionText(project, settlement.constructionSpeed)}
                </Text>
                <Tooltip>
                  <Tooltip.Trigger>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() =>
                        game.cancelProject(world.id, settlement.id, project.id)
                      }
                    >
                      Cancel
                    </Button>
                  </Tooltip.Trigger>
                  <Tooltip.Content>
                    Returns {project.refund.wood} wood, {project.refund.stone}{' '}
                    stone, {project.refund.iron} iron
                  </Tooltip.Content>
                </Tooltip>
              </Stack>
            )}
          </Stack>
        );
      })}
    </Stack>
  );
}
