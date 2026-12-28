import { cn } from 'cn';

import { ButtonHost } from '@atoms/utility/ButtonHost';
import { ButtonAddon } from './parts';
import { buttonBaseClasses, buttonClasses, buttonSizeClasses } from './styles';
import type { ButtonProps } from './types';

const ButtonRoot = ({
  variant = 'filled',
  color = 'primary',
  size = 'md',
  text,
  className,
  type = 'button',
  disabled,
  target,
  href,
  children,
  ...rest
}: ButtonProps) => {
  const classes = cn(
    buttonBaseClasses,
    buttonSizeClasses(size),
    buttonClasses(variant, color),
    className,
  );

  return (
    <ButtonHost
      href={href}
      disabled={disabled}
      type={type}
      target={target}
      className={classes}
      {...rest}
    >
      {children ?? text}
    </ButtonHost>
  );
};

ButtonRoot.displayName = 'Button';

export const Button = Object.assign(ButtonRoot, {
  Addon: ButtonAddon,
});
