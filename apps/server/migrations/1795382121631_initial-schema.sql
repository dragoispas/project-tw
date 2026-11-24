-- Up Migration

CREATE TABLE worlds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE settlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES worlds (id),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE settlement_resources (
  settlement_id uuid PRIMARY KEY REFERENCES settlements (id),
  food integer NOT NULL DEFAULT 0,
  wood integer NOT NULL DEFAULT 0,
  stone integer NOT NULL DEFAULT 0,
  iron integer NOT NULL DEFAULT 0,
  gold integer NOT NULL DEFAULT 0,
  CHECK (food >= 0),
  CHECK (wood >= 0),
  CHECK (stone >= 0),
  CHECK (iron >= 0),
  CHECK (gold >= 0)
);

-- Down Migration

DROP TABLE IF EXISTS settlement_resources;
DROP TABLE IF EXISTS settlements;
DROP TABLE IF EXISTS worlds;