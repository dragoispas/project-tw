import { useState, type FormEvent } from 'react';
import type { TroopKind } from '@game/contracts';
import { Box, Button, Stack, Text, TextField } from '@atoms';

import { supplyLasts, troopLabels, upkeepPerHour } from '@/pieces';

type CreateUnitFormProps = {
  formId: string;
  troops: [TroopKind, number][];
  rates: Partial<Record<TroopKind, number>>;
  productionSpeed: number;
  onSubmit: (form: HTMLFormElement) => void;
};

export function CreateUnitForm({
  formId,
  troops,
  rates,
  productionSpeed,
  onSubmit,
}: CreateUnitFormProps) {
  const [lasts, setLasts] = useState('Choose troops and a food supply.');

  function refresh(form: HTMLFormElement) {
    const data = new FormData(form);
    const selected: Partial<Record<TroopKind, number>> = {};
    for (const [kind] of troops) {
      selected[kind] = Number(data.get(`troop-${kind}`) ?? 0);
    }
    setLasts(
      supplyLasts(
        Number(data.get('food') ?? 0),
        upkeepPerHour(selected, rates, productionSpeed),
      ),
    );
  }

  if (troops.length === 0) return null;

  return (
    <Stack
      as='form'
      gap='sm'
      method='post'
      action='/units'
      aria-labelledby={`${formId}-heading`}
      onInput={(event) => refresh(event.currentTarget)}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(event.currentTarget);
      }}
    >
      <Text as='h3' variant='h6' id={`${formId}-heading`}>
        Create a unit
      </Text>
      <TextField
        id={`${formId}-name`}
        name='name'
        label='Name'
        type='text'
        required
        maxLength={40}
        autoComplete='off'
      />
      <Stack as='fieldset' gap='xs' className='m-0 border-0 p-0'>
        <Box as='legend'>
          <Text as='span' variant='label'>
            Troops
          </Text>
        </Box>
        {troops.map(([kind, count]) => (
          <TextField
            key={kind}
            id={`${formId}-${kind}-count`}
            name={`troop-${kind}`}
            label={`${troopLabels[kind]} (up to ${count})`}
            type='number'
            inputMode='numeric'
            min={0}
            max={count}
            step={1}
            defaultValue={0}
          />
        ))}
      </Stack>
      <TextField
        id={`${formId}-food`}
        name='food'
        label='Food supply'
        type='number'
        inputMode='numeric'
        min={0}
        step={1}
        defaultValue={0}
        required
        helperText={lasts}
      />
      <Button type='submit' size='sm' className='w-fit'>
        Create unit
      </Button>
    </Stack>
  );
}
