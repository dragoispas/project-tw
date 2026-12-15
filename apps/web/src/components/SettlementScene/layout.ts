import type { SettlementBuilding } from './types';

/**
 * Center of each empty pad on `layout.jpeg`, as percentages of the image.
 * Named spots are the clearings. Plots 1–6 are the fenced yards.
 */
export const plotPosition: Record<
  SettlementBuilding,
  { x: number; y: number }
> = {
  lumber: { x: 16, y: 29 },
  ironMine: { x: 61.5, y: 18.5 },
  quarry: { x: 84.4, y: 31.6 },
  headquarters: { x: 50, y: 55 },
  farm: { x: 82, y: 83 },
  warehouse: { x: 50.4, y: 40.4 },
  granary: { x: 70.9, y: 49.3 },
  barracks: { x: 70.6, y: 63.3 },
  archeryRange: { x: 51.1, y: 72.5 },
  stable: { x: 30.6, y: 63.2 },
  siegeWorkshop: { x: 29.3, y: 49.4 },
};
