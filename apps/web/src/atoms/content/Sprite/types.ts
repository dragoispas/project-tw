import type { ImageProps } from '@atoms/content/Image';
import type { SpriteId } from '@/assets/sprites';

export interface SpriteProps extends Omit<ImageProps, 'src'> {
  src: SpriteId;
}

export type { SpriteId };
