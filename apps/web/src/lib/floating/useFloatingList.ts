import { useRef, useState } from 'react';

/**
 * Highlighted index and the item and label lists for one floating listbox or menu.
 * The atom still owns navigation, typeahead, and how a match is applied.
 */
export function useFloatingList() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const elementsRef = useRef<Array<HTMLElement | null>>([]);
  const labelsRef = useRef<Array<string | null>>([]);

  return { activeIndex, setActiveIndex, elementsRef, labelsRef };
}
