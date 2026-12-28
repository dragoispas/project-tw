import { zodResolver } from '@hookform/resolvers/zod';
import type { TroopKind } from '@game/contracts';
import { Box, Button, Stack, Text, TextField } from '@atoms';
import { useForm } from 'react-hook-form';

import { fieldError } from '@lib/field';
import { supplyLasts, troopLabels, upkeepPerHour } from '@/pieces';

import { createUnitSchema } from './schemas';
import type { CreateUnitFormProps } from './types';

function troopDefaults(troops: [TroopKind, number][]) {
  return Object.fromEntries(troops.map(([kind]) => [kind, 0])) as Partial<
    Record<TroopKind, number>
  >;
}

function troopGroupError(error: unknown) {
  if (!error || typeof error !== 'object') return undefined;
  if ('message' in error && typeof error.message === 'string') {
    return error.message;
  }
  if (
    'root' in error &&
    error.root &&
    typeof error.root === 'object' &&
    'message' in error.root &&
    typeof error.root.message === 'string'
  ) {
    return error.root.message;
  }
  return undefined;
}

export function CreateUnitForm({
  formId,
  troops,
  rates,
  productionSpeed,
  onSubmit,
}: CreateUnitFormProps) {
  const schema = createUnitSchema(troops);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      food: 0,
      troops: troopDefaults(troops),
    },
  });
  const food = Number(watch('food') ?? 0);
  const selected = Object.fromEntries(
    troops.map(([kind]) => [kind, Number(watch(`troops.${kind}`) ?? 0)]),
  ) as Partial<Record<TroopKind, number>>;
  const lasts = supplyLasts(
    food,
    upkeepPerHour(selected, rates, productionSpeed),
  );
  const troopsError = troopGroupError(errors.troops);

  if (troops.length === 0) return null;

  return (
    <Stack
      as='form'
      gap='sm'
      method='post'
      action='/units'
      noValidate
      aria-labelledby={`${formId}-heading`}
      onSubmit={handleSubmit(async (values) => {
        const chosen: Partial<Record<TroopKind, number>> = {};
        for (const [kind] of troops) {
          const count = Number(values.troops[kind] ?? 0);
          if (count > 0) chosen[kind] = count;
        }
        const created = await onSubmit({
          name: values.name.trim(),
          food: Number(values.food),
          troops: chosen,
        });
        if (created) {
          reset({
            name: '',
            food: 0,
            troops: troopDefaults(troops),
          });
        }
      })}
    >
      <Text as='h3' variant='h6' id={`${formId}-heading`}>
        Create a unit
      </Text>
      <TextField
        id={`${formId}-name`}
        label='Name'
        type='text'
        maxLength={40}
        autoComplete='off'
        error={fieldError(errors.name?.message)}
        {...register('name')}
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
            label={`${troopLabels[kind]} (up to ${count})`}
            type='number'
            inputMode='numeric'
            min={0}
            max={count}
            step={1}
            error={fieldError(errors.troops?.[kind]?.message)}
            {...register(`troops.${kind}`)}
          />
        ))}
        {troopsError && (
          <Text role='alert' color='custom' className='text-destructive'>
            {troopsError}
          </Text>
        )}
      </Stack>
      <TextField
        id={`${formId}-food`}
        label='Food supply'
        type='number'
        inputMode='numeric'
        min={0}
        step={1}
        helperText={lasts}
        error={fieldError(errors.food?.message)}
        {...register('food')}
      />
      <Button type='submit' size='sm' className='w-fit'>
        Create unit
      </Button>
    </Stack>
  );
}
