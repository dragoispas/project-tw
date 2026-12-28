import { IconLoader2 } from '@tabler/icons-react';
import { cn } from 'cn';

import { spinnerBaseClasses, spinnerClasses } from './styles';
import type { SpinnerProps } from './types';

export const Spinner = ({
  size = 'md',
  label,
  className,
  ...rest
}: SpinnerProps) => {
  return (
    <span
      className={cn(spinnerBaseClasses, spinnerClasses(size), className)}
      {...(label
        ? { role: 'status', 'aria-label': label }
        : { 'aria-hidden': true })}
      {...rest}
    >
      <IconLoader2 />
    </span>
  );
};
