-- Up Migration

CREATE TABLE movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES worlds (id),
  owner_user_id uuid NOT NULL REFERENCES users (id),
  home_settlement_id uuid NOT NULL REFERENCES settlements (id),
  return_settlement_id uuid NOT NULL REFERENCES settlements (id),
  kind text NOT NULL CHECK (kind IN ('attack', 'support', 'relocate')),
  status text NOT NULL CHECK (status IN ('travelling', 'stationed', 'arrived')),
  is_returning boolean NOT NULL DEFAULT false,
  food_supply integer NOT NULL DEFAULT 0 CHECK (food_supply >= 0),
  supply_updated_at timestamptz NOT NULL DEFAULT now(),
  stationed_settlement_id uuid REFERENCES settlements (id),
  origin_settlement_id uuid REFERENCES settlements (id),
  destination_settlement_id uuid REFERENCES settlements (id),
  origin_x double precision,
  origin_y double precision,
  destination_x double precision,
  destination_y double precision,
  distance double precision,
  slowest_minutes_per_coordinate integer,
  departs_at timestamptz,
  arrives_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (
      status = 'travelling'
      AND origin_x IS NOT NULL
      AND origin_y IS NOT NULL
      AND destination_x IS NOT NULL
      AND destination_y IS NOT NULL
      AND destination_settlement_id IS NOT NULL
      AND distance IS NOT NULL
      AND distance >= 0
      AND slowest_minutes_per_coordinate IS NOT NULL
      AND slowest_minutes_per_coordinate > 0
      AND departs_at IS NOT NULL
      AND arrives_at IS NOT NULL
      AND arrives_at > departs_at
    )
    OR (status = 'stationed' AND stationed_settlement_id IS NOT NULL)
    OR (status = 'arrived' AND destination_settlement_id IS NOT NULL)
  )
);

CREATE INDEX movements_world_owner ON movements (world_id, owner_user_id);

CREATE TABLE movement_troops (
  movement_id uuid NOT NULL REFERENCES movements (id) ON DELETE CASCADE,
  kind text NOT NULL,
  count integer NOT NULL CHECK (count > 0),
  PRIMARY KEY (movement_id, kind),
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

-- Down Migration

DROP TABLE movement_troops;
DROP TABLE movements;
