import { cn } from 'cn';
import { cloneElement, isValidElement } from 'react';

import { ButtonHost } from '@atoms/utility/ButtonHost';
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

  return (
    <ButtonHost
      href={href}
      disabled={disabled}
      type={type}
      target={target}
      className={classes}
      aria-label={label}
      {...rest}
    >
      {renderedIcon}
    </ButtonHost>
  );
};

IconButton.displayName = 'IconButton';
