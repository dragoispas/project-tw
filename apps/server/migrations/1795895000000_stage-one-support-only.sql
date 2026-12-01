-- Up Migration

UPDATE units
SET order_kind = 'march'
WHERE order_kind <> 'march';

ALTER TABLE units DROP CONSTRAINT units_order_kind_check;

ALTER TABLE units
ADD CONSTRAINT units_order_kind_check CHECK (order_kind = 'march');

ALTER TABLE units DROP COLUMN retreat_on_attack;

DROP TABLE battle_reports;

DELETE FROM garrison WHERE kind IN ('scout', 'noble');
DELETE FROM unit_troops WHERE kind IN ('scout', 'noble');
DELETE FROM recruitment_orders WHERE kind IN ('scout', 'noble');

-- Down Migration

ALTER TABLE units
ADD COLUMN retreat_on_attack boolean NOT NULL DEFAULT false;

ALTER TABLE units DROP CONSTRAINT units_order_kind_check;

ALTER TABLE units
ADD CONSTRAINT units_order_kind_check CHECK (order_kind IN ('march', 'attack'));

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
