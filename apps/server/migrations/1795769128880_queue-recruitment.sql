-- Up Migration

ALTER TABLE recruitment_orders
DROP CONSTRAINT recruitment_orders_status_check;

ALTER TABLE recruitment_orders
ADD CONSTRAINT recruitment_orders_status_check
CHECK (status IN ('queued', 'training', 'completed', 'cancelled'));

-- Down Migration

ALTER TABLE recruitment_orders
DROP CONSTRAINT recruitment_orders_status_check;

ALTER TABLE recruitment_orders
ADD CONSTRAINT recruitment_orders_status_check
CHECK (status IN ('training', 'completed', 'cancelled'));
