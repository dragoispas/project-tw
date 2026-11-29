-- Up Migration

ALTER TABLE units
ALTER COLUMN stationed_settlement_id DROP NOT NULL;

ALTER TABLE units
ADD COLUMN origin_settlement_id uuid REFERENCES settlements (id),
ADD COLUMN destination_settlement_id uuid REFERENCES settlements (id),
ADD COLUMN origin_x double precision,
ADD COLUMN origin_y double precision,
ADD COLUMN destination_x double precision,
ADD COLUMN destination_y double precision,
ADD COLUMN distance double precision,
ADD COLUMN slowest_minutes_per_coordinate integer,
ADD COLUMN departs_at timestamptz,
ADD COLUMN arrives_at timestamptz,
ADD COLUMN is_returning boolean NOT NULL DEFAULT false;

ALTER TABLE units
ADD CONSTRAINT units_trip_check CHECK (
  (
    stationed_settlement_id IS NOT NULL
    AND destination_settlement_id IS NULL
    AND departs_at IS NULL
    AND arrives_at IS NULL
  )
  OR (
    stationed_settlement_id IS NULL
    AND destination_settlement_id IS NOT NULL
    AND origin_x IS NOT NULL
    AND origin_y IS NOT NULL
    AND destination_x IS NOT NULL
    AND destination_y IS NOT NULL
    AND distance IS NOT NULL
    AND distance >= 0
    AND slowest_minutes_per_coordinate IS NOT NULL
    AND slowest_minutes_per_coordinate > 0
    AND departs_at IS NOT NULL
    AND arrives_at IS NOT NULL
    AND arrives_at > departs_at
  )
);

-- Down Migration

ALTER TABLE units DROP CONSTRAINT units_trip_check;

ALTER TABLE units
DROP COLUMN origin_settlement_id,
DROP COLUMN destination_settlement_id,
DROP COLUMN origin_x,
DROP COLUMN origin_y,
DROP COLUMN destination_x,
DROP COLUMN destination_y,
DROP COLUMN distance,
DROP COLUMN slowest_minutes_per_coordinate,
DROP COLUMN departs_at,
DROP COLUMN arrives_at,
DROP COLUMN is_returning;

ALTER TABLE units
ALTER COLUMN stationed_settlement_id SET NOT NULL;
