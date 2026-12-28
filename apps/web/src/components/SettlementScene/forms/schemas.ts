import type { TroopKind } from '@game/contracts';
import { z } from 'zod';

const wholeNumber = (message: string) =>
  z.preprocess((value) => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && value.trim() !== '') return Number(value);
    return Number.NaN;
  }, z.number({ error: message }).int(message));

export function createUnitSchema(available: [TroopKind, number][]) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, 'Give the unit a name of 1 to 40 characters')
        .max(40, 'Give the unit a name of 1 to 40 characters'),
      food: wholeNumber('Food supply has to be a whole number').pipe(
        z.number().min(0, 'Food supply has to be a whole number'),
      ),
      troops: z.record(
        z.string(),
        wholeNumber('Troop counts have to be whole numbers'),
      ),
    })
    .superRefine((value, ctx) => {
      let chosen = 0;

      for (const [kind, max] of available) {
        const count = value.troops[kind] ?? 0;
        if (!Number.isInteger(count) || count < 0 || count > max) {
          ctx.addIssue({
            code: 'custom',
            path: ['troops', kind],
            message: 'Troop counts have to be whole numbers',
          });
        }
        if (count > 0) chosen += count;
      }

      if (chosen === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['troops'],
          message: 'Choose at least one troop',
        });
      }
    });
}

export const addUnitFoodSchema = z.object({
  food: wholeNumber('Food supply has to be a whole number above 0').pipe(
    z.number().gt(0, 'Food supply has to be a whole number above 0'),
  ),
});

export const commandSchema = z.object({
  destinationSettlementId: z.string().min(1, 'Choose a settlement'),
  returnSettlementId: z.string(),
});
