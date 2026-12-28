import {
  arrow as arrowMiddleware,
  autoUpdate,
  flip,
  FloatingArrow,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  size,
  useFloating,
  useTransitionStatus,
  type FloatingFocusManagerProps,
  type Placement,
} from '@floating-ui/react';
import { cn } from 'cn';
import { useRef, type HTMLAttributes } from 'react';

import { Box } from '@atoms/structure/Box';

import {
  floatingArrowClasses,
  floatingPositionerClasses,
  floatingSurfaceClasses,
  floatingTransitionMs,
} from './styles';
import type {
  FloatingAlign,
  FloatingContentDefaults,
  FloatingContentProps,
  FloatingHost,
  FloatingSide,
} from './types';

export interface FloatingPanelProps
  extends FloatingContentProps, HTMLAttributes<HTMLDivElement> {
  host: FloatingHost;
  /** What each placement prop falls back to. */
  defaults: FloatingContentDefaults;
  /** The panel's node in a `FloatingTree`, for nested menus. */
  nodeId?: string;
  /** Wraps the panel in `FloatingFocusManager` with these props. */
  focusManager?: Omit<FloatingFocusManagerProps, 'context' | 'children'>;
}

const toPlacement = (side: FloatingSide, align: FloatingAlign): Placement =>
  align === 'center' ? side : `${side}-${align}`;

/**
 * Positions the panel against the trigger and keeps it on screen. It renders in a portal: inside
 * the trigger's `<dialog>` when there is one, so it shares the dialog's top layer.
 *
 * The positioner exposes `--floating-available-width`, `--floating-available-height`, and
 * `--floating-reference-width` for sizing the surface.
 */
export const FloatingPanel = ({
  host,
  defaults,
  nodeId,
  focusManager,
  side = defaults.side,
  align = defaults.align,
  sideOffset = defaults.sideOffset,
  alignOffset = defaults.alignOffset,
  collisionPadding = defaults.collisionPadding,
  arrow = defaults.arrow,
  className,
  children,
  ...rest
}: FloatingPanelProps) => {
  const arrowRef = useRef<SVGSVGElement>(null);
  const { context, floatingStyles, placement } = useFloating({
    rootContext: host.context,
    nodeId,
    open: host.context.open,
    placement: toPlacement(side, align),
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset({ mainAxis: sideOffset, alignmentAxis: alignOffset }),
      flip({ padding: collisionPadding }),
      shift({ padding: collisionPadding }),
      size({
        padding: collisionPadding,
        apply({ availableWidth, availableHeight, elements, rects }) {
          const { style } = elements.floating;
          style.setProperty('--floating-available-width', `${availableWidth}px`);
          style.setProperty(
            '--floating-available-height',
            `${availableHeight}px`,
          );
          style.setProperty(
            '--floating-reference-width',
            `${rects.reference.width}px`,
          );
        },
      }),
      arrow && arrowMiddleware({ element: arrowRef, padding: 8 }),
    ],
  });
  const { isMounted, status } = useTransitionStatus(context, {
    duration: floatingTransitionMs,
  });

  if (!isMounted) return null;

  const panel = (
    <Box
      ref={host.setFloating}
      style={floatingStyles}
      className={floatingPositionerClasses}
    >
      <Box
        {...host.getFloatingProps(rest)}
        data-side={placement.split('-')[0]}
        data-status={status}
        className={cn(floatingSurfaceClasses, className)}
      >
        {arrow && (
          <FloatingArrow
            ref={arrowRef}
            context={context}
            width={12}
            height={6}
            strokeWidth={1}
            className={floatingArrowClasses}
          />
        )}
        {children}
      </Box>
    </Box>
  );

  return (
    <FloatingPortal
      root={host.context.elements.domReference?.closest('dialog') ?? undefined}
    >
      {focusManager ? (
        <FloatingFocusManager context={context} {...focusManager}>
          {panel}
        </FloatingFocusManager>
      ) : (
        panel
      )}
    </FloatingPortal>
  );
};

FloatingPanel.displayName = 'FloatingPanel';
