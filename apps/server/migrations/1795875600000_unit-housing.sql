-- Up Migration

ALTER TABLE units
ADD COLUMN housed boolean NOT NULL DEFAULT false;

-- Down Migration

ALTER TABLE units
DROP COLUMN housed;
