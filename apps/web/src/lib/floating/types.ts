import type {
  FloatingRootContext,
  OpenChangeReason,
  UseInteractionsReturn,
} from '@floating-ui/react';

export type FloatingSide = 'top' | 'right' | 'bottom' | 'left';

export type FloatingAlign = 'start' | 'center' | 'end';

/** Where a panel sits against its trigger. Every floating `Content` part takes these. */
export interface FloatingContentProps {
  /** The side of the trigger the panel opens on. It flips when that side has no room. */
  side?: FloatingSide;
  /** How the panel lines up along that side. `start` and `end` follow the text direction. */
  align?: FloatingAlign;
  /** Pixels between the trigger and the panel. */
  sideOffset?: number;
  /** Pixels the panel moves away from its `start` or `end` alignment. */
  alignOffset?: number;
  /** Pixels the panel keeps from the viewport edge. */
  collisionPadding?: number;
  /** Draws an arrow that points at the trigger. */
  arrow?: boolean;
}

export type FloatingContentDefaults = Required<FloatingContentProps>;

export type FloatingOpenChangeHandler = (
  open: boolean,
  event?: Event,
  reason?: OpenChangeReason,
) => void;

/** One floating panel: its open state, its elements, and the props its interactions add. */
export interface FloatingHost extends UseInteractionsReturn {
  context: FloatingRootContext;
  setReference: (node: Element | null) => void;
  setFloating: (node: HTMLElement | null) => void;
}
