import type { RibbonColor, RibbonPosition } from './types';

const corners: Record<RibbonPosition, string> = {
  'top-right':
    'absolute top-0 right-0 h-24 w-24 overflow-hidden pointer-events-none',
  'top-left':
    'absolute top-0 left-0 h-24 w-24 overflow-hidden pointer-events-none',
};

const banners: Record<RibbonPosition, string> = {
  'top-right': 'absolute top-5 right-[-2.25rem] w-40 rotate-45',
  'top-left': 'absolute top-5 left-[-2.25rem] w-40 -rotate-45',
};

const bannerBase =
  'block py-1 text-center text-[10px] font-bold uppercase leading-5';

const fills: Record<RibbonColor, string> = {
  primary: 'bg-primary text-primary-foreground shadow-md',
  secondary: 'bg-secondary text-secondary-foreground shadow-md',
  tertiary: 'bg-muted text-muted-foreground shadow-md',
  glass: 'glass',
  custom: '',
};

export function ribbonCornerClasses(position: RibbonPosition): string {
  return corners[position];
}

export function ribbonClasses(
  position: RibbonPosition,
  color: RibbonColor,
): string {
  return `${banners[position]} ${bannerBase} ${fills[color]}`.trim();
}
