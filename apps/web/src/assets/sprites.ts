// Id: path under assets/, drop the extension, turn `_` into `-`,
// turn each folder into a `:` segment, prefix `asset:`.
// frames/corner_simple.png → asset:frames:corner-simple

import cornerSimple from './frames/corner_simple.png';
import ironFrame from './frames/iron-frame.png';
import ironFrameEmbossed from './frames/iron_frame_embossed.png';
import ironFrameOrnate from './frames/iron_frame_ornate.png';
import ironFrameSimple from './frames/iron_frame_simple.png';

export const sprites = {
  'asset:frames:corner-simple': { src: cornerSimple, width: 512, height: 513 },
  'asset:frames:iron-frame': { src: ironFrame, width: 48, height: 48 },
  'asset:frames:iron-frame-embossed': {
    src: ironFrameEmbossed,
    width: 512,
    height: 512,
  },
  'asset:frames:iron-frame-ornate': {
    src: ironFrameOrnate,
    width: 2048,
    height: 2048,
  },
  'asset:frames:iron-frame-simple': {
    src: ironFrameSimple,
    width: 512,
    height: 512,
  },
} as const;

export type SpriteId = keyof typeof sprites;
