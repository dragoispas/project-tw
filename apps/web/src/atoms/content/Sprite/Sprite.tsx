import { Image } from '@atoms/content/Image';
import { sprites } from '@/assets/sprites';

import type { SpriteProps } from './types';

export const Sprite = ({ src, ...rest }: SpriteProps) => {
  return <Image src={sprites[src]} {...rest} />;
};
