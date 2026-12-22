import { useState, type FormEvent, type ReactNode } from 'react';
import type { MapSettlement, Settlement } from '@game/contracts';
import { Button, Select, Stack } from '@atoms';

type CommandFormProps = {
  formId: string;
  action: string;
  stationedSettlementId: string | null;
  settlements: Settlement[];
  mapSettlements: MapSettlement[];
  onSubmit: (form: HTMLFormElement) => void;
  actions?: ReactNode;
};

export function CommandForm({
  formId,
  action,
  stationedSettlementId,
  settlements,
  mapSettlements,
  onSubmit,
  actions,
}: CommandFormProps) {
  const [destination, setDestination] = useState('');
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
      aria-labelledby={`${formId}-send`}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(event.currentTarget);
      }}
    >
      <input type='hidden' name='order' value='support' />
      <Select
        id={`${formId}-return`}
        name='returnSettlementId'
        label='Return to'
        defaultValue=''
        helperText='Origin is the settlement this unit is leaving, when you own it. Otherwise it is the settlement the unit last left.'
      >
        {returnChoices.map((choice) => (
          <Select.Option key={choice.value || 'origin'} value={choice.value}>
            {choice.label}
          </Select.Option>
        ))}
      </Select>
      <Select
        id={`${formId}-target`}
        name='destinationSettlementId'
        label='Send to'
        placeholder='Choose a settlement'
        value={destination}
        onValueChange={setDestination}
      >
        {destinations.map((choice) => (
          <Select.Option key={choice.value} value={choice.value}>
            {choice.label}
          </Select.Option>
        ))}
      </Select>
      <Stack direction='row' gap='xs' wrap>
        <Button
          id={`${formId}-send`}
          type='submit'
          size='sm'
          disabled={destination === ''}
        >
          Send support
        </Button>
        {actions}
      </Stack>
    </Stack>
  );
}
