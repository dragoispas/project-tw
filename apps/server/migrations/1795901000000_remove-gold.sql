-- Up Migration

DELETE FROM construction_projects WHERE kind = 'gold_mine';
DELETE FROM buildings WHERE kind = 'gold_mine';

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

ALTER TABLE settlements DROP CONSTRAINT assignments_fit_population;
ALTER TABLE settlements
ADD CONSTRAINT assignments_fit_population CHECK (
  food_villagers + wood_villagers + stone_villagers + iron_villagers <= villagers
);

ALTER TABLE settlements DROP COLUMN gold_villagers;
ALTER TABLE settlements DROP COLUMN gold_reserve;
ALTER TABLE settlement_resources DROP COLUMN gold;

UPDATE worlds
SET config = jsonb_set(
  config - 'goldReserve',
  '{productionPerVillagerPerHour}',
  (config->'productionPerVillagerPerHour') - 'gold'
);

-- Down Migration

ALTER TABLE settlement_resources
ADD COLUMN gold integer NOT NULL DEFAULT 0 CHECK (gold >= 0);

ALTER TABLE settlements
ADD COLUMN gold_reserve integer NOT NULL DEFAULT 10000 CHECK (gold_reserve >= 0),
ADD COLUMN gold_villagers integer NOT NULL DEFAULT 0 CHECK (gold_villagers >= 0);

ALTER TABLE settlements DROP CONSTRAINT assignments_fit_population;
ALTER TABLE settlements
ADD CONSTRAINT assignments_fit_population CHECK (
  food_villagers + wood_villagers + stone_villagers + iron_villagers + gold_villagers
  <= villagers
);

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
  'gold_mine',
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
SELECT world_id, id, 'gold_mine', 1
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
  'gold_mine',
  'market',
  'barracks',
  'archery_range',
  'stable',
  'siege_workshop',
  'wall',
  'watchtower',
  'noble'
));

UPDATE worlds
SET config = jsonb_set(
  jsonb_set(config, '{goldReserve}', '10000'::jsonb, true),
  '{productionPerVillagerPerHour,gold}',
  '10'::jsonb,
  true
);
