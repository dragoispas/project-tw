import { cn } from 'cn';
import {
  cloneElement,
  isValidElement,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
} from 'react';

import {
  buttonBaseClasses,
  buttonClasses,
  iconButtonIconClasses,
  iconButtonSizeClasses,
} from '@atoms/controls/Button/styles';
import type { IconButtonProps } from './types';

export const IconButton = ({
  variant = 'text',
  color = 'tertiary',
  size = 'sm',
  target,
  label,
  icon,
  className,
  iconClass,
  type = 'button',
  href,
  disabled,
  ...rest
}: IconButtonProps) => {
  const classes = cn(
    buttonBaseClasses,
    iconButtonSizeClasses(size),
    buttonClasses(variant, color),
    className,
  );
  const renderedIcon = isValidElement<{ className?: string }>(icon)
    ? cloneElement(icon, {
        className: cn(
          iconButtonIconClasses(size),
          iconClass,
          icon.props.className,
        ),
      })
    : icon;

  if (href && !disabled) {
    return (
      <a
        href={href}
        data-slot='button'
        className={classes}
        aria-label={label}
        target={target}
        rel={target ? 'noopener noreferrer' : undefined}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {renderedIcon}
      </a>
    );
  }

  return (
    <button
      type={type}
      data-slot='button'
      className={classes}
      aria-label={label}
      disabled={disabled}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {renderedIcon}
    </button>
  );
};

IconButton.displayName = 'IconButton';
