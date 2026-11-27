-- Up Migration

CREATE TABLE construction_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES worlds (id),
  settlement_id uuid NOT NULL REFERENCES settlements (id),
  kind text NOT NULL,
  target_level integer NOT NULL CHECK (target_level >= 1),
  status text NOT NULL CHECK (status IN ('building', 'paused', 'completed', 'cancelled')),
  wood_cost integer NOT NULL CHECK (wood_cost >= 0),
  stone_cost integer NOT NULL CHECK (stone_cost >= 0),
  iron_cost integer NOT NULL CHECK (iron_cost >= 0),
  required_worker_hours integer NOT NULL CHECK (required_worker_hours > 0),
  completed_worker_hours numeric NOT NULL DEFAULT 0 CHECK (completed_worker_hours >= 0),
  assigned_workers integer NOT NULL DEFAULT 0 CHECK (assigned_workers >= 0),
  last_progress_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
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

CREATE UNIQUE INDEX one_active_project_per_building
  ON construction_projects (settlement_id, kind)
  WHERE status IN ('building', 'paused');

-- Down Migration

DROP TABLE construction_projects;