import { type FormEvent } from 'react';
import type { TroopKind } from '@game/contracts';
import { Box, Button, Stack, Switch, Text, TextField } from '@atoms';

import { useGame } from '@/game';
import {
  placeById,
  supplyLasts,
  troopLabels,
  upkeepPerHour,
} from '@/pieces';

import { drawerSectionClasses } from '../styles';
import type { SettlementSceneProps } from '../types';

import { CommandForm } from './CommandForm';
import { CreateUnitForm } from './CreateUnitForm';

export function DrawerUnits({ settlement }: SettlementSceneProps) {
  const game = useGame();
  const world = game.world;
  if (!world) return null;

  const stationed = [
    ...game.units.filter(
      (unit) => unit.stationedSettlementId === settlement.id,
    ),
    ...game.hosted.filter(
      (unit) => unit.stationedSettlementId === settlement.id,
    ),
  ];
  const rates = Object.fromEntries(
    settlement.troopOffers.map((offer) => [offer.kind, offer.foodUpkeep]),
  );
  const garrisonTroops = (
    Object.entries(settlement.garrison) as [TroopKind, number][]
  ).filter(([, count]) => count > 0);

  return (
    <Stack as='section' gap='sm' className={drawerSectionClasses} aria-labelledby='drawer-units'>
      <Text as='h2' variant='h5' id='drawer-units'>
        Units
      </Text>
      {stationed.length === 0 && garrisonTroops.length === 0 && (
        <Text color='muted'>No units are stationed here.</Text>
      )}
      {stationed.map((unit) => {
        const guest = game.hosted.some((visitor) => visitor.id === unit.id);
        const troopList = (Object.entries(unit.troops) as [TroopKind, number][])
          .filter(([, count]) => count > 0)
          .map(([kind, count]) => `${count} ${troopLabels[kind]}`)
          .join(', ');
        const supply = unit.housed
          ? 'Housed, supply sealed.'
          : supplyLasts(
              unit.foodSupply,
              upkeepPerHour(unit.troops, rates, settlement.productionSpeed),
            );

        return (
          <Box
            key={unit.id}
            as='article'
            padding='sm'
            rounded='md'
            surface='muted'
          >
            <Stack gap='xs'>
              <Text as='h3' variant='h6'>
                {unit.name}
              </Text>
              <Text color='muted'>{guest ? 'Not yours' : 'Yours'}</Text>
              <Text>{troopList || 'No troops'}</Text>
              <Text>
                {unit.foodSupply} food. {supply}
              </Text>
              {game.orderNotice?.unitId === unit.id &&
                game.orderNotice.tone === 'error' && (
                  <Text role='alert' color='custom' className='text-destructive'>
                    {game.orderNotice.text}
                  </Text>
                )}
              <Stack
                as='form'
                direction='row'
                align='end'
                gap='xs'
                wrap
                method='post'
                action={`/worlds/${world.id}/units/${unit.id}/supply`}
                aria-label={`Add food to ${unit.name}`}
                onSubmit={(event: FormEvent<HTMLFormElement>) => {
                  event.preventDefault();
                  const amount = Number(
                    new FormData(event.currentTarget).get('food') ?? 0,
                  );
                  game.addUnitFood(world.id, unit.id, amount);
                }}
              >
                <TextField
                  id={`${unit.id}-food`}
                  name='food'
                  label='Add food'
                  type='number'
                  inputMode='numeric'
                  min={1}
                  step={1}
                  required
                  className='w-20'
                />
                <Button type='submit' size='sm'>
                  Add
                </Button>
              </Stack>
              <Switch
                id={`${unit.id}-house`}
                label='House'
                checked={unit.housed}
                onChange={(event) =>
                  game.setHousing(
                    world.id,
                    unit.id,
                    event.currentTarget.checked,
                  )
                }
              />
              {guest ? (
                <Stack gap='xs'>
                  {unit.returnSettlementId && (
                    <Text>
                      Return to{' '}
                      {placeById(
                        unit.returnSettlementId,
                        unit.returnSettlementName,
                        game.mapSettlements,
                      )}
                    </Text>
                  )}
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='w-fit'
                    onClick={() => game.dismissTroopUnit(world.id, unit.id)}
                  >
                    Send back
                  </Button>
                </Stack>
              ) : (
                <CommandForm
                  formId={unit.id}
                  action={`/worlds/${world.id}/units/${unit.id}/command`}
                  stationedSettlementId={unit.stationedSettlementId}
                  settlements={game.settlements}
                  mapSettlements={game.mapSettlements}
                  onSubmit={(form) =>
                    game.commandTroopUnit(world.id, unit.id, form)
                  }
                  actions={
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => game.dissolveTroopUnit(world.id, unit)}
                    >
                      Dissolve
                    </Button>
                  }
                />
              )}
            </Stack>
          </Box>
        );
      })}
      <CreateUnitForm
        formId={settlement.id}
        troops={garrisonTroops}
        rates={rates}
        productionSpeed={settlement.productionSpeed}
        onSubmit={(form) => game.createTroopUnit(world.id, settlement.id, form)}
      />
    </Stack>
  );
}
