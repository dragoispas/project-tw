-- Up Migration

ALTER TABLE units
ADD COLUMN order_kind text NOT NULL DEFAULT 'march' CHECK (order_kind IN ('march', 'attack')),
ADD COLUMN return_settlement_id uuid REFERENCES settlements (id);

CREATE TABLE battle_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES worlds (id),
  settlement_id uuid NOT NULL REFERENCES settlements (id),
  attacker_user_id uuid NOT NULL REFERENCES users (id),
  defender_user_id uuid REFERENCES users (id),
  unit_name text NOT NULL,
  winner text NOT NULL CHECK (winner IN ('attacker', 'defender')),
  captured boolean NOT NULL,
  summary text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX battle_reports_world_attacker ON battle_reports (world_id, attacker_user_id);
CREATE INDEX battle_reports_world_defender ON battle_reports (world_id, defender_user_id);

-- Down Migration

DROP TABLE battle_reports;

ALTER TABLE units
DROP COLUMN order_kind,
DROP COLUMN return_settlement_id;
