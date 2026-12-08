import { createContext, useContext } from 'react';

import type { FloatingHost } from '@lib/floating';

export const TooltipContext = createContext<FloatingHost | null>(null);

export function useTooltipContext() {
  const value = useContext(TooltipContext);

  if (!value) {
    throw new Error('Tooltip parts must be rendered inside <Tooltip>.');
  }

  return value;
}
