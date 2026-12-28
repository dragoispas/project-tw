-- Up Migration

DELETE FROM construction_projects WHERE kind IN ('market', 'wall', 'watchtower', 'noble');
DELETE FROM buildings WHERE kind IN ('market', 'wall', 'watchtower', 'noble');

ALTER TABLE buildings DROP CONSTRAINT buildings_kind_check;
ALTER TABLE buildings
ADD CONSTRAINT buildings_kind_check CHECK (kind IN (
  'headquarters',
  'warehouse',
  'granary',
  'farm',
  'lumber',
  'quarry',
  'iron_mine',
  'barracks',
  'archery_range',
  'stable',
  'siege_workshop'
));

ALTER TABLE construction_projects DROP CONSTRAINT construction_projects_kind_check;
ALTER TABLE construction_projects
ADD CONSTRAINT construction_projects_kind_check CHECK (kind IN (
  'headquarters',
  'warehouse',
  'granary',
  'farm',
  'lumber',
  'quarry',
  'iron_mine',
  'barracks',
  'archery_range',
  'stable',
  'siege_workshop'
));

ALTER TABLE recruitment_orders DROP CONSTRAINT recruitment_orders_building_check;
ALTER TABLE recruitment_orders
ADD CONSTRAINT recruitment_orders_building_check
CHECK (building IN ('barracks', 'archeryRange', 'stable', 'siegeWorkshop'));

-- Down Migration

ALTER TABLE recruitment_orders DROP CONSTRAINT recruitment_orders_building_check;
ALTER TABLE recruitment_orders
ADD CONSTRAINT recruitment_orders_building_check
CHECK (building IN ('barracks', 'archeryRange', 'stable', 'siegeWorkshop', 'noble'));

ALTER TABLE buildings DROP CONSTRAINT buildings_kind_check;
ALTER TABLE buildings
ADD CONSTRAINT buildings_kind_check CHECK (kind IN (
  'headquarters',
  'warehouse',
  'granary',
  'farm',
  'lumber',
  'quarry',
  'iron_mine',
  'market',
  'barracks',
  'archery_range',
  'stable',
  'siege_workshop',
  'wall',
  'watchtower',
  'noble'
));

INSERT INTO buildings (world_id, settlement_id, kind, level)
SELECT world_id, id, 'market', 1
FROM settlements;

ALTER TABLE construction_projects DROP CONSTRAINT construction_projects_kind_check;
ALTER TABLE construction_projects
ADD CONSTRAINT construction_projects_kind_check CHECK (kind IN (
  'headquarters',
  'warehouse',
  'granary',
  'farm',
  'lumber',
  'quarry',
  'iron_mine',
  'market',
  'barracks',
  'archery_range',
  'stable',
  'siege_workshop',
  'wall',
  'watchtower',
  'noble'
));
