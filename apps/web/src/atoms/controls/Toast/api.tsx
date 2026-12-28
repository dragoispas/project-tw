import { isValidElement } from 'react';
import {
  toast as sonnerToast,
  type ExternalToast,
  type ToastT,
} from 'sonner';

import { TOASTER_DEFAULTS } from './constants';
import { DefaultToast } from './DefaultToast';
import type {
  ToastCustomRender,
  ToastId,
  ToastMessage,
  ToastOptions,
  ToastPromise,
  ToastPromiseExtendedResult,
  ToastPromiseHandle,
  ToastPromiseOptions,
  ToastPromiseResult,
  ToastTone,
} from './types';

function toSonnerOptions(options?: ToastOptions): ExternalToast {
  if (!options) {
    return {};
  }

  return {
    id: options.id,
    duration: options.duration,
    position: options.position,
    closeButton: options.closeButton,
    dismissible: options.dismissible,
    toasterId: options.toasterId,
    testId: options.testId,
    onDismiss: options.onDismiss
      ? (toast: ToastT) => options.onDismiss?.({ id: toast.id })
      : undefined,
    onAutoClose: options.onAutoClose
      ? (toast: ToastT) => options.onAutoClose?.({ id: toast.id })
      : undefined,
  };
}

function show(tone: ToastTone, message: ToastMessage, options?: ToastOptions) {
  const closeButton = options?.closeButton ?? TOASTER_DEFAULTS.closeButton;
  const duration =
    options?.duration ?? (tone === 'loading' ? Infinity : undefined);
  const dismissible = options?.dismissible ?? tone !== 'loading';

  return sonnerToast.custom(
    (id) => (
      <DefaultToast
        id={id}
        tone={tone}
        title={message}
        description={options?.description}
        icon={options?.icon}
        action={options?.action}
        cancel={options?.cancel}
        closeButton={closeButton}
      />
    ),
    {
      ...toSonnerOptions(options),
      duration,
      dismissible,
    },
  );
}

function isPromiseExtended(
  value: unknown,
): value is ToastPromiseExtendedResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    !isValidElement(value) &&
    'message' in value
  );
}

async function resolvePromiseValue<Data>(
  value:
    | ToastPromiseResult<Data>
    | ToastPromiseExtendedResult
    | ToastPromiseOptions<Data>['success']
    | ToastPromiseOptions<Data>['error']
    | undefined,
  data: Data,
): Promise<
  ToastMessage | ToastPromiseExtendedResult | undefined
> {
  if (typeof value === 'function') {
    return await (
      value as (
        data: Data,
      ) =>
        | ToastMessage
        | ToastPromiseExtendedResult
        | Promise<ToastMessage | ToastPromiseExtendedResult>
    )(data);
  }

  return value as ToastMessage | ToastPromiseExtendedResult | undefined;
}

function promiseDescription(
  resolved: ToastMessage | ToastPromiseExtendedResult | undefined,
  fallback?: ToastMessage,
): ToastMessage | undefined {
  if (isPromiseExtended(resolved)) {
    return resolved.description ?? fallback;
  }

  return fallback;
}

function toastOptionsFromPromise<Data>(
  data?: ToastPromiseOptions<Data>,
): ToastOptions {
  if (!data) {
    return {};
  }

  return {
    id: data.id,
    duration: data.duration,
    position: data.position,
    closeButton: data.closeButton,
    dismissible: data.dismissible,
    icon: data.icon,
    action: data.action,
    cancel: data.cancel,
    onDismiss: data.onDismiss,
    onAutoClose: data.onAutoClose,
    toasterId: data.toasterId,
    testId: data.testId,
  };
}

function toastRoot(message: ToastMessage, options?: ToastOptions) {
  return show('default', message, options);
}

export const toast = Object.assign(toastRoot, {
  success: (message: ToastMessage, options?: ToastOptions) =>
    show('success', message, options),
  info: (message: ToastMessage, options?: ToastOptions) =>
    show('info', message, options),
  warning: (message: ToastMessage, options?: ToastOptions) =>
    show('warning', message, options),
  error: (message: ToastMessage, options?: ToastOptions) =>
    show('error', message, options),
  loading: (message: ToastMessage, options?: ToastOptions) =>
    show('loading', message, options),
  custom: (render: ToastCustomRender, options?: ToastOptions) =>
    sonnerToast.custom(render, toSonnerOptions(options)),
  dismiss: (id?: ToastId) => sonnerToast.dismiss(id),
  promise: <Data,>(
    promise: ToastPromise<Data>,
    data?: ToastPromiseOptions<Data>,
  ): ToastPromiseHandle<Data> => {
    const pending = Promise.resolve(
      typeof promise === 'function' ? promise() : promise,
    );
    let id: ToastId | undefined;

    if (data?.loading !== undefined) {
      id = show('loading', data.loading, {
        ...toastOptionsFromPromise(data),
        duration: data.duration ?? Infinity,
        dismissible: false,
      });
    }

    let outcome: ['resolve', Data] | ['reject', unknown] | undefined;
    let shouldDismiss = id !== undefined;

    const settled = pending
      .then(async (response) => {
        outcome = ['resolve', response];

        if (response instanceof Error) {
          throw response;
        }

        if (isValidElement(response)) {
          shouldDismiss = false;
          id = show('default', response, {
            ...toastOptionsFromPromise(data),
            id,
          });
          return;
        }

        if (data?.success === undefined) {
          return;
        }

        shouldDismiss = false;
        const resolved = await resolvePromiseValue(data.success, response);
        const description = await resolvePromiseValue(
          data.description,
          response,
        );
        const descriptionMessage = isPromiseExtended(description)
          ? description.message
          : description;

        if (isPromiseExtended(resolved)) {
          id = show('success', resolved.message, {
            ...toastOptionsFromPromise(data),
            ...resolved,
            description: promiseDescription(resolved, descriptionMessage),
            id,
          });
          return;
        }

        id = show('success', resolved ?? '', {
          ...toastOptionsFromPromise(data),
          description: descriptionMessage,
          id,
        });
      })
      .catch(async (error: unknown) => {
        outcome = ['reject', error];

        if (data?.error === undefined) {
          return;
        }

        shouldDismiss = false;
        const resolved = await resolvePromiseValue(data.error, error);
        const description = await resolvePromiseValue(data.description, error);
        const descriptionMessage = isPromiseExtended(description)
          ? description.message
          : description;

        if (isPromiseExtended(resolved)) {
          id = show('error', resolved.message, {
            ...toastOptionsFromPromise(data),
            ...resolved,
            description: promiseDescription(resolved, descriptionMessage),
            id,
          });
          return;
        }

        id = show('error', resolved ?? '', {
          ...toastOptionsFromPromise(data),
          description: descriptionMessage,
          id,
        });
      })
      .finally(() => {
        if (shouldDismiss && id !== undefined) {
          sonnerToast.dismiss(id);
        }

        void data?.finally?.();
      });

    const unwrap = () =>
      settled.then(() => {
        if (!outcome) {
          throw new Error('Promise toast settled without a result');
        }

        if (outcome[0] === 'reject') {
          throw outcome[1];
        }

        return outcome[1];
      });

    if (id === undefined) {
      return { unwrap };
    }

    return Object.assign(id, { unwrap });
  },
});
