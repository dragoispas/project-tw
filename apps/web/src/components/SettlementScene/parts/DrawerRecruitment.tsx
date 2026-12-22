import { Button, Stack, Text } from '@atoms';

import { useGame } from '@/game';
import {
  buildingLevels,
  durationText,
  offerCost,
  troopLabels,
} from '@/pieces';

import { drawerSectionClasses } from '../styles';
import type { SettlementSceneProps } from '../types';

export function DrawerRecruitment({ settlement }: SettlementSceneProps) {
  const game = useGame();
  const world = game.world;
  if (!world) return null;

  const buildings = buildingLevels.filter(
    ([kind]) =>
      settlement.troopOffers.some((offer) => offer.building === kind) ||
      settlement.training.some((order) => order.building === kind),
  );

  return (
    <Stack
      as='section'
      gap='sm'
      className={drawerSectionClasses}
      aria-labelledby='drawer-recruitment'
    >
      <Text as='h2' variant='h5' id='drawer-recruitment'>
        Recruitment
      </Text>
      {buildings.length === 0 ? (
        <Text color='muted'>No troops can be trained yet.</Text>
      ) : (
        buildings.map(([kind, label]) => (
          <Stack key={kind} gap='xs'>
            <Text as='h3' variant='h6'>
              {label}
            </Text>
            {settlement.training
              .filter((order) => order.building === kind)
              .map((order) => (
                <Text key={order.id} variant='bodySm'>
                  {troopLabels[order.kind]} —{' '}
                  {order.status === 'training'
                    ? durationText(
                        (order.requiredMinutes - order.elapsedMinutes) /
                          settlement.productionSpeed,
                      )
                    : 'queued'}
                </Text>
              ))}
            {settlement.troopOffers
              .filter((offer) => offer.building === kind)
              .map((offer) => (
                <Stack key={offer.kind} gap='xs'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='w-fit'
                    onClick={() =>
                      game.recruit(world.id, settlement.id, offer.kind)
                    }
                  >
                    Recruit {troopLabels[offer.kind]}
                  </Button>
                  <Text variant='bodySm' color='muted'>
                    {offerCost(offer)} — {durationText(offer.trainingMinutes)} —{' '}
                    upkeep {offer.foodUpkeep}
                  </Text>
                </Stack>
              ))}
          </Stack>
        ))
      )}
    </Stack>
  );
}
