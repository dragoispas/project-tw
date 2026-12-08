import { createContext, useContext } from 'react';

import type { FloatingHost } from '@lib/floating';

export interface SelectContextValue {
  value: string;
  activeIndex: number | null;
  optionClass?: string;
  getItemProps: FloatingHost['getItemProps'];
  pick: (index: number) => void;
}

export const SelectContext = createContext<SelectContextValue | null>(null);

export function useSelectContext() {
  const value = useContext(SelectContext);

  if (!value) {
    throw new Error('Select.Option must be rendered inside <Select>.');
  }

  return value;
}
