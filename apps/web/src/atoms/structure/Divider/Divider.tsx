import { DividerElegant, DividerOrnate, DividerSimple } from './parts';
import type { DividerProps } from './types';

export const Divider = ({
  variant = 'simple',
  orientation = 'horizontal',
  color = 'border',
  ...rest
}: DividerProps) => {
  if (variant === 'elegant') return <DividerElegant {...rest} />;
  if (variant === 'ornate') return <DividerOrnate {...rest} />;

  return <DividerSimple orientation={orientation} color={color} {...rest} />;
};

Divider.displayName = 'Divider';
