import {
  useClick,
  useInteractions,
  useListNavigation,
  useRole,
  useTypeahead,
} from '@floating-ui/react';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  useFloatingDismiss,
  useFloatingRoot,
  type FloatingHost,
} from '@lib/floating';

export interface SelectOptionEntry {
  value: string;
  disabled: boolean;
  icon?: ReactNode;
  label: ReactNode;
  text: string;
}

interface UseSelectInput {
  options: SelectOptionEntry[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled: boolean;
}

/**
 * The value and the listbox. Arrow keys open the list on the selected option. Typing jumps to a
 * matching option, and picks it while the list is closed, as a native select does.
 */
export function useSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
}: UseSelectInput) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? '');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const current = value ?? uncontrolled;
  const selected = options.findIndex((option) => option.value === current);
  const selectedIndex = selected < 0 ? null : selected;
  const elementsRef = useRef<Array<HTMLElement | null>>([]);
  // From props, so typeahead works while the list is closed and unmounted.
  const labelsRef = useRef<Array<string | null>>([]);

  useLayoutEffect(() => {
    labelsRef.current = options.map((option) =>
      option.disabled ? null : option.text,
    );
  });

  const root = useFloatingRoot();
  const { context } = root;

  const choose = (index: number) => {
    const next = options[index]?.value;

    if (next === undefined) return;
    if (value === undefined) setUncontrolled(next);
    if (next !== current) onValueChange?.(next);
  };

  const pick = (index: number) => {
    choose(index);
    context.onOpenChange(false);
  };

  const click = useClick(context, { event: 'mousedown', enabled: !disabled });
  const dismiss = useFloatingDismiss(context);
  const role = useRole(context, { role: 'select' });
  const listNavigation = useListNavigation(context, {
    listRef: elementsRef,
    activeIndex,
    selectedIndex,
    loop: true,
    enabled: !disabled,
    onNavigate: setActiveIndex,
  });
  const typeahead = useTypeahead(context, {
    listRef: labelsRef,
    activeIndex,
    selectedIndex,
    enabled: !disabled,
    onMatch: context.open ? setActiveIndex : choose,
  });
  const interactions = useInteractions([
    click,
    dismiss,
    role,
    listNavigation,
    typeahead,
  ]);
  const host = useMemo<FloatingHost>(
    () => ({ ...root, ...interactions }),
    [root, interactions],
  );

  useEffect(() => {
    if (disabled) context.onOpenChange(false);
  }, [disabled, context]);

  return {
    value: current,
    activeIndex,
    elementsRef,
    host,
    pick,
  };
}
