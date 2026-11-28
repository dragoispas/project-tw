-- Up Migration

ALTER TABLE settlements
ADD COLUMN x integer,
ADD COLUMN y integer,
ADD COLUMN spawned_for_user_id uuid REFERENCES users (id);

CREATE UNIQUE INDEX settlements_world_coordinate
  ON settlements (world_id, x, y);

-- Down Migration

DROP INDEX settlements_world_coordinate;

ALTER TABLE settlements
DROP COLUMN spawned_for_user_id,
DROP COLUMN x,
DROP COLUMN y;
