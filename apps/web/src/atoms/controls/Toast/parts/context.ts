import { createContext, useContext } from 'react';

import type { ToastTone } from '@atoms/controls/Toast/types';

export interface ToastContextValue {
  tone: ToastTone;
}

/** `null` outside a toast, so a part still renders on its own. */
export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToastContext() {
  return useContext(ToastContext);
}
