-- Up Migration

ALTER TABLE settlements
ADD COLUMN gold_reserve integer NOT NULL DEFAULT 10000 CHECK (gold_reserve >= 0);

-- Down Migration

ALTER TABLE settlements
DROP COLUMN gold_reserve;