import type { ToastTone } from './types';

const tones: Record<ToastTone, string> = {
  default: 'text-foreground',
  success: 'text-success',
  info: 'text-info',
  warning: 'text-warning',
  error: 'text-destructive',
  loading: 'text-muted-foreground',
};

export function toastToneIconClasses(tone: ToastTone): string {
  return tones[tone];
}
