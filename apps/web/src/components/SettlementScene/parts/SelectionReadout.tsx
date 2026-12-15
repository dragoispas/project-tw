import { Stack, Text } from '@atoms';

import { readoutClasses } from '../styles';

type SelectionReadoutProps = {
  label: string | null;
  level: number | null;
  constructing: boolean;
};

export function SelectionReadout({ label, level, constructing }: SelectionReadoutProps) {
  const message = label == null || level == null
    ? 'Select a building'
    : constructing
      ? `${label}, level ${level} — under construction`
      : `${label}, level ${level}`;

  return (
    <Stack as="aside" gap="xs" aria-label="Selected building" className={readoutClasses}>
      <Text as="p" variant="caption" color="muted">Selected</Text>
      <Text as="p" variant="body">{message}</Text>
    </Stack>
  );
}
