import { cn } from 'cn';

import { textBaseClasses, textClasses } from './styles';
import type { TextProps } from './types';

export const Text = ({
  as: Tag = 'p',
  variant = 'body',
  color = 'default',
  align,
  className,
  ...rest
}: TextProps) => (
  <Tag
    className={cn(
      textBaseClasses,
      textClasses(variant, color, align),
      className,
    )}
    {...rest}
  />
);
