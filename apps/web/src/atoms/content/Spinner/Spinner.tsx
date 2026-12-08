import {
  IconLoader,
  IconLoader2,
  IconLoader3,
  IconLoader4,
} from '@tabler/icons-react';
import { cn } from 'cn';
import type { ComponentType } from 'react';

import { spinnerBaseClasses, spinnerClasses } from './styles';
import type { SpinnerProps, SpinnerVariant } from './types';

const loaders: Record<SpinnerVariant, ComponentType<{ className?: string }>> = {
  'loader-1': IconLoader,
  'loader-2': IconLoader2,
  'loader-3': IconLoader3,
  'loader-4': IconLoader4,
};

export const Spinner = ({
  variant = 'loader-3',
  size = 'md',
  label,
  className,
  ...rest
}: SpinnerProps) => {
  const Loader = loaders[variant];

  return (
    <span
      className={cn(spinnerBaseClasses, spinnerClasses(size), className)}
      data-variant={variant}
      {...(label
        ? { role: 'status', 'aria-label': label }
        : { 'aria-hidden': true })}
      {...rest}
    >
      <Loader />
    </span>
  );
};
