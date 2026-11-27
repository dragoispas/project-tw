-- Up Migration

CREATE TABLE garrison (
  world_id uuid NOT NULL REFERENCES worlds (id),
  settlement_id uuid NOT NULL REFERENCES settlements (id),
  kind text NOT NULL,
  count integer NOT NULL CHECK (count >= 0),
  PRIMARY KEY (settlement_id, kind),
  CHECK (kind IN (
    'spearman',
    'swordsman',
    'archer',
    'scout',
    'lightCavalry',
    'heavyCavalry',
    'ram',
    'catapult',
    'noble'
  ))
);

CREATE TABLE recruitment_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES worlds (id),
  settlement_id uuid NOT NULL REFERENCES settlements (id),
  building text NOT NULL,
  kind text NOT NULL,
  status text NOT NULL CHECK (status IN ('training', 'completed', 'cancelled')),
  required_minutes numeric NOT NULL CHECK (required_minutes > 0),
  elapsed_minutes numeric NOT NULL DEFAULT 0 CHECK (elapsed_minutes >= 0),
  last_progress_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (building IN ('barracks', 'archeryRange', 'stable', 'siegeWorkshop', 'noble')),
  CHECK (kind IN (
    'spearman',
    'swordsman',
    'archer',
    'scout',
    'lightCavalry',
    'heavyCavalry',
    'ram',
    'catapult',
    'noble'
  ))
);

CREATE UNIQUE INDEX one_training_order_per_building
  ON recruitment_orders (settlement_id, building)
  WHERE status = 'training';

-- Down Migration

DROP TABLE recruitment_orders;
DROP TABLE garrison;
