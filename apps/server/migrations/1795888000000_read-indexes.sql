-- Up Migration

CREATE INDEX units_due_arrival ON units (world_id, arrives_at) WHERE arrives_at IS NOT NULL;

CREATE INDEX units_stationed_settlement ON units (stationed_settlement_id) WHERE stationed_settlement_id IS NOT NULL;

CREATE INDEX settlements_world_owner ON settlements (world_id, owner_user_id);

-- Down Migration

DROP INDEX settlements_world_owner;
DROP INDEX units_stationed_settlement;
DROP INDEX units_due_arrival;
