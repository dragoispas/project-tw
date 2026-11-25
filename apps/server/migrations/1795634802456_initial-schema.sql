-- Up Migration

ALTER TABLE worlds
ADD COLUMN config jsonb NOT NULL DEFAULT '{
  "version": 1,
  "productionPerVillagerPerHour": {
    "food": 70,
    "wood": 60,
    "stone": 50,
    "iron": 40,
    "gold": 10
  },
  "foodUpkeepPerVillagerPerHour": 1,
  "goldReserve": 10000
}'::jsonb;

-- Down Migration

ALTER TABLE worlds
DROP COLUMN config;