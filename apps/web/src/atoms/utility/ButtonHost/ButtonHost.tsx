import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
} from 'react';

import type { ButtonHostProps } from './types';

/** A link when `href` is set and the control is enabled. Otherwise a button. */
export const ButtonHost = ({
  href,
  disabled,
  type = 'button',
  target,
  className,
  children,
  ...rest
}: ButtonHostProps) => {
  if (href && !disabled) {
    return (
      <a
        href={href}
        data-slot='button'
        className={className}
        target={target}
        rel={target ? 'noopener noreferrer' : undefined}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      data-slot='button'
      className={className}
      disabled={disabled}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
};

ButtonHost.displayName = 'ButtonHost';
