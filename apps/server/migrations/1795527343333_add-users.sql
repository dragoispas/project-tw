-- Up Migration

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE settlements
ADD COLUMN owner_user_id uuid REFERENCES users (id);

-- Down Migration

ALTER TABLE settlements
DROP COLUMN owner_user_id;

DROP TABLE users;