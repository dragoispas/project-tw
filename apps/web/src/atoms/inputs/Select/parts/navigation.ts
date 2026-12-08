import { isValidElement, type ReactNode } from 'react';

/** Wraps past either end when `loop` is set, otherwise stops at the ends. */
export function getItemAt<T>(
  items: T[],
  index: number,
  loop: boolean,
): T | undefined {
  if (items.length === 0) {
    return undefined;
  }

  if (loop) {
    return items[((index % items.length) + items.length) % items.length];
  }

  return items[Math.min(Math.max(index, 0), items.length - 1)];
}

/** `text` is lowercased already; `query` is the typed buffer, lowercased. */
export function findTypeaheadItem<T extends { text: string }>(
  items: T[],
  query: string,
): T | undefined {
  return items.find((item) => item.text.startsWith(query));
}

/** The visible text of a label, so typeahead matches what the option shows. */
export function nodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(nodeText).join('');
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    return nodeText(node.props.children);
  }

  return '';
}
