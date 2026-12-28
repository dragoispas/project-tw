import { useMergeRefs } from '@floating-ui/react';
import {
  cloneElement,
  type HTMLProps,
  type ReactElement,
  type Ref,
} from 'react';

import type { FloatingHost } from './types';

/** One element that passes its props and `ref` on to a DOM element, such as `Button`. */
export type FloatingTriggerElement = ReactElement<
  HTMLProps<Element> & { ref?: Ref<Element> }
>;

export interface FloatingTriggerProps {
  host: Pick<FloatingHost, 'setReference' | 'getReferenceProps'>;
  children: FloatingTriggerElement;
}

/** Makes its child the trigger. The interaction props are merged with the child's own. */
export const FloatingTrigger = ({ host, children }: FloatingTriggerProps) => {
  const ref = useMergeRefs([host.setReference, children.props.ref]);

  return cloneElement(children, {
    ...host.getReferenceProps(children.props),
    ref,
  });
};
