import layout from './layout.jpeg';
import level1 from './castle/level_1.png';
import level2 from './castle/level_2.png';
import level3 from './castle/level_3.png';
import level4 from './castle/level_4.png';
import level5 from './castle/level_5.png';

export const settlementLayout = layout;

/** One 1024 square per headquarters level. The building is centered in the canvas. */
const castleLevels = [level1, level2, level3, level4, level5] as const;

export function castleImage(level: number) {
  if (level < 1) return null;
  return castleLevels[Math.min(level, castleLevels.length) - 1] ?? null;
}
