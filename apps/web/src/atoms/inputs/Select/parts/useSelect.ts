import {
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
} from '@floating-ui/react';
import {
  createContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { findTypeaheadItem, getItemAt } from './navigation';

export interface SelectOptionEntry {
  value: string;
  disabled: boolean;
  icon?: ReactNode;
  label: ReactNode;
  text: string;
}

export interface SelectContextValue {
  listboxId: string;
  value: string;
  highlighted?: string;
  optionClass?: string;
  pick: (value: string) => void;
  highlight: (value: string) => void;
}

export const SelectContext = createContext<SelectContextValue | null>(null);

export const optionId = (listboxId: string, value: string) =>
  `${listboxId}-option-${encodeURIComponent(value)}`;

interface UseSelectInput {
  options: SelectOptionEntry[];
  listboxId: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled: boolean;
  optionClass?: string;
}

const openKeys = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

export function useSelect({
  options,
  listboxId,
  value,
  defaultValue,
  onValueChange,
  disabled,
  optionClass,
}: UseSelectInput) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? '');
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<string>();
  const current = value ?? uncontrolled;

  const rootRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef<string>(undefined);
  const { refs, floatingStyles } = useFloating({
    open,
    placement: 'bottom-start',
    strategy: 'fixed',
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply({ rects, elements, availableHeight }) {
          Object.assign(elements.floating.style, {
            minWidth: `${rects.reference.width}px`,
            // Cap at the previous `max-h-72` (18rem), or the space left in the viewport.
            maxHeight: `${Math.min(availableHeight, 288)}px`,
          });
        },
      }),
    ],
    whileElementsMounted: autoUpdate,
  });
  const typeahead = useRef('');
  const typeaheadTimer = useRef<number>(undefined);

  const enabled = options.filter((option) => !option.disabled);

  const focusOption = (next: string) => {
    setHighlighted(next);
    document.getElementById(optionId(listboxId, next))?.focus();
  };

  const openList = () => {
    if (disabled || open) {
      return;
    }

    const start = (
      enabled.find((option) => option.value === current) ?? enabled[0]
    )?.value;
    focusOnOpen.current = start;
    setHighlighted(start);
    setOpen(true);
  };

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    setHighlighted(undefined);

    const trigger = refs.domReference.current;

    if (restoreFocus && trigger instanceof HTMLElement) {
      trigger.focus();
    }
  };

  const pick = (next: string) => {
    if (value === undefined) {
      setUncontrolled(next);
    }

    if (next !== current) {
      onValueChange?.(next);
    }

    close(true);
  };

  const toggle = () => {
    if (open) {
      close(false);
    } else {
      openList();
    }
  };

  useLayoutEffect(() => {
    if (!open || focusOnOpen.current === undefined) {
      return;
    }

    document.getElementById(optionId(listboxId, focusOnOpen.current))?.focus();
  }, [open, listboxId]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onOutside = (event: Event) => {
      const path = event.composedPath();
      const floating = refs.floating.current;
      const insideRoot =
        rootRef.current !== null && path.includes(rootRef.current);
      const insideList = floating !== null && path.includes(floating);

      if (!insideRoot && !insideList) {
        setOpen(false);
        setHighlighted(undefined);
      }
    };

    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('focusin', onOutside);

    return () => {
      document.removeEventListener('pointerdown', onOutside, true);
      document.removeEventListener('focusin', onOutside);
    };
  }, [open]);

  useEffect(() => {
    if (disabled) {
      setOpen(false);
      setHighlighted(undefined);
    }
  }, [disabled]);

  useEffect(() => () => window.clearTimeout(typeaheadTimer.current), []);

  const onTypeahead = (event: KeyboardEvent<HTMLElement>) => {
    if (
      event.key.length !== 1 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return;
    }

    typeahead.current += event.key.toLocaleLowerCase();
    window.clearTimeout(typeaheadTimer.current);
    typeaheadTimer.current = window.setTimeout(() => {
      typeahead.current = '';
    }, 500);

    const match = findTypeaheadItem(enabled, typeahead.current);

    if (match) {
      event.preventDefault();
      focusOption(match.value);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled || event.defaultPrevented) {
      return;
    }

    if (!open) {
      if (
        event.target === refs.domReference.current &&
        openKeys.includes(event.key)
      ) {
        event.preventDefault();
        openList();
      }

      return;
    }

    const index = enabled.findIndex((option) => option.value === highlighted);

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const next =
          index < 0 && event.key === 'ArrowUp'
            ? enabled.at(-1)
            : getItemAt(
                enabled,
                index + (event.key === 'ArrowDown' ? 1 : -1),
                true,
              );

        if (next) {
          focusOption(next.value);
        }

        break;
      }
      case 'Home':
      case 'End': {
        event.preventDefault();
        const next = event.key === 'Home' ? enabled[0] : enabled.at(-1);

        if (next) {
          focusOption(next.value);
        }

        break;
      }
      case 'Escape':
        event.preventDefault();
        close(true);
        break;
      case 'Tab':
        close(false);
        break;
      case 'Enter':
      case ' ':
        if (highlighted !== undefined && index >= 0) {
          event.preventDefault();
          pick(highlighted);
        }

        break;
      default:
        onTypeahead(event);
    }
  };

  const context: SelectContextValue = {
    listboxId,
    value: current,
    highlighted,
    optionClass,
    pick,
    highlight: setHighlighted,
  };

  return {
    value: current,
    open,
    activeDescendant:
      open && highlighted !== undefined
        ? optionId(listboxId, highlighted)
        : undefined,
    context,
    rootRef,
    refs,
    floatingStyles,
    toggle,
    onKeyDown,
  };
}
