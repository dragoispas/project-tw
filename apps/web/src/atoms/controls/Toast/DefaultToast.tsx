import { isValidElement, type ReactNode } from 'react';
import { toast as sonnerToast } from 'sonner';

import { Button } from '@atoms/controls/Button';
import { Stack } from '@atoms/structure/Stack';
import { Toast } from './Toast';
import type {
  ToastActionProp,
  ToastId,
  ToastMessage,
  ToastTone,
} from './types';

function resolveMessage(value: ToastMessage | undefined): ReactNode {
  return typeof value === 'function' ? value() : value;
}

function isToastAction(
  value: ToastActionProp,
): value is Exclude<ToastActionProp, ReactNode> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !isValidElement(value) &&
    'label' in value &&
    'onClick' in value
  );
}

function renderAction(
  id: ToastId,
  value: ToastActionProp | undefined,
  kind: 'action' | 'cancel',
) {
  if (value == null) {
    return null;
  }

  if (!isToastAction(value)) {
    return value;
  }

  return (
    <Button
      size='sm'
      variant={kind === 'cancel' ? 'outline' : 'filled'}
      color={kind === 'cancel' ? 'secondary' : 'primary'}
      onClick={(event) => {
        value.onClick(event);

        if (!event.defaultPrevented) {
          sonnerToast.dismiss(id);
        }
      }}
    >
      {value.label}
    </Button>
  );
}

export interface DefaultToastProps {
  id: ToastId;
  tone: ToastTone;
  title: ToastMessage;
  description?: ToastMessage;
  icon?: ReactNode | null;
  action?: ToastActionProp;
  cancel?: ToastActionProp;
  closeButton: boolean;
}

/** Paper toast used by `toast()`, `toast.success()`, and the other typed helpers. */
export const DefaultToast = ({
  id,
  tone,
  title,
  description,
  icon,
  action,
  cancel,
  closeButton,
}: DefaultToastProps) => {
  const showIcon = icon !== null && (icon !== undefined || tone !== 'default');
  const showClose = closeButton && tone !== 'loading';

  return (
    <Toast tone={tone}>
      {showIcon ? <Toast.Icon>{icon}</Toast.Icon> : null}
      <Stack direction='column' gap='xs' className='min-w-0 flex-1'>
        <Toast.Title>{resolveMessage(title)}</Toast.Title>
        {description != null ? (
          <Toast.Description>{resolveMessage(description)}</Toast.Description>
        ) : null}
        {action != null || cancel != null ? (
          <Toast.Actions>
            {renderAction(id, cancel, 'cancel')}
            {renderAction(id, action, 'action')}
          </Toast.Actions>
        ) : null}
      </Stack>
      {showClose ? <Toast.Close toastId={id} /> : null}
    </Toast>
  );
};

DefaultToast.displayName = 'Toast.Default';
