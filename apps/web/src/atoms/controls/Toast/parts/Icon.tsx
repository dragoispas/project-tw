import {
  IconAlertTriangle,
  IconCircleCheck,
  IconCircleX,
  IconInfoCircle,
} from '@tabler/icons-react';
import { cn } from 'cn';

import { Spinner } from '@atoms/content/Spinner';
import { Stack } from '@atoms/structure/Stack';
import { toastToneIconClasses } from '@atoms/controls/Toast/styles';
import type { ToastIconProps, ToastTone } from '@atoms/controls/Toast/types';
import { useToastContext } from './context';

function toneIcon(tone: ToastTone) {
  switch (tone) {
    case 'success':
      return <IconCircleCheck aria-hidden='true' />;
    case 'info':
      return <IconInfoCircle aria-hidden='true' />;
    case 'warning':
      return <IconAlertTriangle aria-hidden='true' />;
    case 'error':
      return <IconCircleX aria-hidden='true' />;
    case 'loading':
      return <Spinner size='sm' />;
    default:
      return null;
  }
}

export const ToastIcon = ({
  tone,
  className,
  children,
  ...rest
}: ToastIconProps) => {
  const toast = useToastContext();
  const resolvedTone = tone ?? toast?.tone ?? 'default';
  const icon = children ?? toneIcon(resolvedTone);

  if (!icon) {
    return null;
  }

  return (
    <Stack
      as='span'
      direction='row'
      align='center'
      justify='center'
      className={cn(
        'mt-0.5 size-5 shrink-0 [&_svg]:size-5',
        toastToneIconClasses(resolvedTone),
        className,
      )}
      {...rest}
    >
      {icon}
    </Stack>
  );
};

ToastIcon.displayName = 'Toast.Icon';
