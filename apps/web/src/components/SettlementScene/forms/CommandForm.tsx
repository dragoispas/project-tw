import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Select, Stack } from '@atoms';
import { Controller, useForm } from 'react-hook-form';

import { fieldError } from '@lib/field';

import { commandSchema } from './schemas';
import type { CommandFormProps, CommandFormValues } from './types';

export function CommandForm({
  formId,
  action,
  stationedSettlementId,
  settlements,
  mapSettlements,
  onSubmit,
  actions,
}: CommandFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CommandFormValues>({
    resolver: zodResolver(commandSchema),
    defaultValues: {
      destinationSettlementId: '',
      returnSettlementId: '',
    },
  });
  const standing = mapSettlements.find(
    (candidate) => candidate.id === stationedSettlementId,
  );
  const ownsStanding = settlements.some(
    (home) => home.id === stationedSettlementId,
  );
  const originLabel =
    ownsStanding && standing
      ? `Origin — ${standing.name} (${standing.x}, ${standing.y})`
      : 'Origin';
  const returnChoices = [
    { value: '', label: originLabel },
    ...settlements
      .filter((home) => home.id !== stationedSettlementId)
      .map((home) => {
        const spot = mapSettlements.find((candidate) => candidate.id === home.id);
        return {
          value: home.id,
          label: spot ? `${home.name} (${spot.x}, ${spot.y})` : home.name,
        };
      }),
  ];
  const destinations = mapSettlements
    .filter((candidate) => candidate.id !== stationedSettlementId)
    .map((candidate) => ({
      value: candidate.id,
      label: `${candidate.name} (${candidate.x}, ${candidate.y})`,
    }));

  return (
    <Stack
      as='form'
      gap='sm'
      method='post'
      action={action}
      noValidate
      aria-labelledby={`${formId}-send`}
      onSubmit={handleSubmit(async (values) => {
        await onSubmit({
          order: 'support',
          destinationSettlementId: values.destinationSettlementId,
          returnSettlementId:
            values.returnSettlementId === '' ? null : values.returnSettlementId,
        });
      })}
    >
      <Controller
        name='returnSettlementId'
        control={control}
        render={({ field }) => (
          <Select
            id={`${formId}-return`}
            name={field.name}
            label='Return to'
            value={field.value}
            onValueChange={field.onChange}
            helperText='Origin is the settlement this unit is leaving, when you own it. Otherwise it is the settlement the unit last left.'
            error={fieldError(errors.returnSettlementId?.message)}
          >
            {returnChoices.map((choice) => (
              <Select.Option key={choice.value || 'origin'} value={choice.value}>
                {choice.label}
              </Select.Option>
            ))}
          </Select>
        )}
      />
      <Controller
        name='destinationSettlementId'
        control={control}
        render={({ field }) => (
          <Select
            id={`${formId}-target`}
            name={field.name}
            label='Send to'
            placeholder='Choose a settlement'
            value={field.value}
            onValueChange={field.onChange}
            error={fieldError(errors.destinationSettlementId?.message)}
          >
            {destinations.map((choice) => (
              <Select.Option key={choice.value} value={choice.value}>
                {choice.label}
              </Select.Option>
            ))}
          </Select>
        )}
      />
      <Stack direction='row' gap='xs' wrap>
        <Button id={`${formId}-send`} type='submit' size='sm'>
          Send support
        </Button>
        {actions}
      </Stack>
    </Stack>
  );
}
