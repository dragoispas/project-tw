import { cn } from 'cn';

import { imageLayoutClasses, imageLayoutStyle } from './styles';
import type { ImageProps } from './types';

const toNumber = (value: number | string | undefined) => {
  const parsed = typeof value === 'string' ? Number.parseFloat(value) : value;

  return parsed != null && Number.isFinite(parsed) ? parsed : undefined;
};

export const Image = ({
  src,
  alt,
  layout = 'constrained',
  width,
  height,
  loading = 'lazy',
  decoding = 'async',
  className,
  style,
  ...rest
}: ImageProps) => {
  const source = typeof src === 'string' ? { src } : src;
  const resolvedWidth = toNumber(width) ?? source.width;
  const resolvedHeight = toNumber(height) ?? source.height;

  return (
    <img
      src={source.src}
      alt={alt}
      width={resolvedWidth}
      height={resolvedHeight}
      loading={loading}
      decoding={decoding}
      className={cn(imageLayoutClasses(layout), className)}
      style={{
        ...imageLayoutStyle(layout, resolvedWidth, resolvedHeight),
        ...style,
      }}
      {...rest}
    />
  );
};
