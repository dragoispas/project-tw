-- Up Migration

ALTER TABLE settlements
ADD COLUMN granary_capacity integer NOT NULL DEFAULT 5000 CHECK (granary_capacity >= 0),
ADD COLUMN warehouse_capacity integer NOT NULL DEFAULT 5000 CHECK (warehouse_capacity >= 0);

-- Down Migration

ALTER TABLE settlements
DROP COLUMN granary_capacity,
DROP COLUMN warehouse_capacity;