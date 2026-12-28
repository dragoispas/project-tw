import type { ReactNode } from 'react';
import type {
  MapSettlement,
  Settlement,
  TroopKind,
  UnitCommand,
} from '@game/contracts';

export type CreateUnitFormValues = {
  name: string;
  food: number;
  troops: Partial<Record<TroopKind, number>>;
};

export type CreateUnitFormProps = {
  formId: string;
  troops: [TroopKind, number][];
  rates: Partial<Record<TroopKind, number>>;
  productionSpeed: number;
  onSubmit: (values: CreateUnitFormValues) => Promise<boolean>;
};

export type CommandFormValues = {
  destinationSettlementId: string;
  returnSettlementId: string;
};

export type CommandFormProps = {
  formId: string;
  action: string;
  stationedSettlementId: string | null;
  settlements: Settlement[];
  mapSettlements: MapSettlement[];
  onSubmit: (command: UnitCommand) => void | Promise<void>;
  actions?: ReactNode;
};

export type AddUnitFoodFormProps = {
  unitId: string;
  unitName: string;
  action: string;
  onSubmit: (food: number) => void | Promise<void>;
};
