-- Up Migration

ALTER TABLE settlements
ADD COLUMN food_villagers integer NOT NULL DEFAULT 10 CHECK (food_villagers >= 0),
ADD COLUMN wood_villagers integer NOT NULL DEFAULT 0 CHECK (wood_villagers >= 0),
ADD COLUMN stone_villagers integer NOT NULL DEFAULT 0 CHECK (stone_villagers >= 0),
ADD COLUMN iron_villagers integer NOT NULL DEFAULT 0 CHECK (iron_villagers >= 0),
ADD COLUMN gold_villagers integer NOT NULL DEFAULT 0 CHECK (gold_villagers >= 0);

ALTER TABLE settlements
ADD CONSTRAINT assignments_fit_population CHECK (
  food_villagers + wood_villagers + stone_villagers + iron_villagers + gold_villagers
  <= villagers
);

-- Down Migration

ALTER TABLE settlements
DROP CONSTRAINT assignments_fit_population;

ALTER TABLE settlements
DROP COLUMN food_villagers,
DROP COLUMN wood_villagers,
DROP COLUMN stone_villagers,
DROP COLUMN iron_villagers,
DROP COLUMN gold_villagers;