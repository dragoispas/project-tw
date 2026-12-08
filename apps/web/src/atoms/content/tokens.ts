export type TextColor =
  | 'default'
  | 'muted'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'custom';

export const textColorClasses: Record<TextColor, string> = {
  default: 'text-foreground',
  muted: 'text-muted-foreground',
  primary: 'text-primary',
  secondary: 'text-secondary-foreground',
  accent: 'text-primary',
  custom: '',
};

export type TextAlign = 'start' | 'center' | 'end';

export const textAlignClasses: Record<TextAlign, string> = {
  start: 'text-left rtl:text-right',
  center: 'text-center',
  end: 'text-right rtl:text-left',
};
