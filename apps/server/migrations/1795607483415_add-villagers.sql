-- Up Migration

ALTER TABLE settlements
ADD COLUMN villagers integer NOT NULL DEFAULT 10 CHECK (villagers >= 0);

ALTER TABLE settlement_resources
ADD COLUMN food_updated_at timestamptz NOT NULL DEFAULT now();

-- Down Migration

ALTER TABLE settlement_resources
DROP COLUMN food_updated_at;

ALTER TABLE settlements
DROP COLUMN villagers;
