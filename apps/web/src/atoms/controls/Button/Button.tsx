import { cn } from 'cn';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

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
  const content = children ?? text;

  if (href && !disabled) {
    return (
      <a
        href={href}
        data-slot='button'
        className={classes}
        target={target}
        rel={target ? 'noopener noreferrer' : undefined}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      data-slot='button'
      className={classes}
      disabled={disabled}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  );
};

ButtonRoot.displayName = 'Button';

export const Button = Object.assign(ButtonRoot, {
  Addon: ButtonAddon,
});
