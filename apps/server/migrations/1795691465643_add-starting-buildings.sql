-- Up Migration

CREATE TABLE buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES worlds (id),
  settlement_id uuid NOT NULL REFERENCES settlements (id),
  kind text NOT NULL,
  level integer NOT NULL CHECK (level >= 1),
  UNIQUE (settlement_id, kind),
  CHECK (kind IN (
    'headquarters',
    'warehouse',
    'granary',
    'farm',
    'lumber',
    'quarry',
    'iron_mine',
    'gold_mine',
    'market',
    'barracks',
    'archery_range',
    'stable',
    'siege_workshop',
    'wall',
    'watchtower',
    'noble'
  ))
);

INSERT INTO buildings (world_id, settlement_id, kind, level)
SELECT settlements.world_id, settlements.id, starting.kind, 1
FROM settlements
CROSS JOIN (
  VALUES
    ('headquarters'),
    ('warehouse'),
    ('granary'),
    ('farm'),
    ('lumber'),
    ('quarry'),
    ('iron_mine'),
    ('gold_mine'),
    ('market')
) AS starting (kind);

-- Down Migration

DROP TABLE buildings;