-- Up Migration

ALTER TABLE units
ADD COLUMN retreat_on_attack boolean NOT NULL DEFAULT false;

-- Down Migration

ALTER TABLE units
DROP COLUMN retreat_on_attack;
