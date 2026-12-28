import type {
  HTMLAttributes,
  MouseEvent,
  ReactElement,
  ReactNode,
} from 'react';

/** Viewport corner or edge. A toast without `position` uses the Toaster default. */
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type ToastTone =
  | 'default'
  | 'success'
  | 'info'
  | 'warning'
  | 'error'
  | 'loading';

export type ToastId = string | number;

/** Title or description. A function runs when the toast renders. */
export type ToastMessage = ReactNode | (() => ReactNode);

export interface ToastAction {
  label: ReactNode;
  onClick: (
    event: MouseEvent<HTMLButtonElement> | MouseEvent<HTMLAnchorElement>,
  ) => void;
}

export type ToastActionProp = ToastAction | ReactNode;

export interface ToastCallbackToast {
  id: ToastId;
}

export interface ToastOptions {
  id?: ToastId;
  description?: ToastMessage;
  duration?: number;
  position?: ToastPosition;
  closeButton?: boolean;
  dismissible?: boolean;
  /** Replaces the tone icon. `null` hides it. */
  icon?: ReactNode | null;
  action?: ToastActionProp;
  cancel?: ToastActionProp;
  onDismiss?: (toast: ToastCallbackToast) => void;
  onAutoClose?: (toast: ToastCallbackToast) => void;
  toasterId?: string;
  testId?: string;
}

export type ToastPromise<Data = unknown> = Promise<Data> | (() => Promise<Data>);

export type ToastPromiseResult<Data = unknown> =
  | ToastMessage
  | ((data: Data) => ToastMessage | Promise<ToastMessage>);

export interface ToastPromiseExtendedResult extends ToastOptions {
  message: ToastMessage;
}

export type ToastPromiseExtended<Data = unknown> =
  | ToastPromiseExtendedResult
  | ((
      data: Data,
    ) => ToastPromiseExtendedResult | Promise<ToastPromiseExtendedResult>);

export interface ToastPromiseOptions<Data = unknown>
  extends Omit<ToastOptions, 'description'> {
  loading?: ToastMessage;
  success?: ToastPromiseResult<Data> | ToastPromiseExtended<Data>;
  error?: ToastPromiseResult | ToastPromiseExtended;
  description?: ToastPromiseResult;
  finally?: () => void | Promise<void>;
}

export type ToastPromiseHandle<Data = unknown> = {
  unwrap: () => Promise<Data>;
} & (ToastId | object);

export type ToastCustomRender = (id: ToastId) => ReactElement;

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  tone?: ToastTone;
}

export interface ToastIconProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: ToastTone;
}

export type ToastTitleProps = Omit<HTMLAttributes<HTMLParagraphElement>, 'color'>;

export type ToastDescriptionProps = Omit<
  HTMLAttributes<HTMLParagraphElement>,
  'color'
>;

export type ToastActionsProps = HTMLAttributes<HTMLDivElement>;

export interface ToastCloseProps {
  /** Dismisses this toast. */
  toastId: ToastId;
  /** Accessible name of the button. Defaults to `Close`. */
  label?: string;
  className?: string;
}

export interface ToasterProps {
  /** Default stack. A toast can still pass its own `position`. */
  position?: ToastPosition;
  closeButton?: boolean;
  duration?: number;
  visibleToasts?: number;
  expand?: boolean;
  id?: string;
  className?: string;
}
