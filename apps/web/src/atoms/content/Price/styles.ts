import type { ContentAlignment } from './types';

const priceAlignment: Record<ContentAlignment, string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

export function priceClasses(alignment: ContentAlignment): string {
  return priceAlignment[alignment];
}

export const priceMetaClasses = 'text-sm text-primary';
export const priceValueClasses = 'text-4xl font-extrabold';
