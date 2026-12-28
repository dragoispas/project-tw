import { createContext, useContext } from 'react';

import type { PopoverPresentation } from '@atoms/controls/Popover/presentation';
import type { FloatingHost } from '@lib/floating';

export interface PopoverContextValue extends FloatingHost {
  presentation: PopoverPresentation;
}

export const PopoverContext = createContext<PopoverContextValue | null>(null);

export function usePopoverContext() {
  const value = useContext(PopoverContext);

  if (!value) {
    throw new Error('Popover parts must be rendered inside <Popover>.');
  }

  return value;
}
