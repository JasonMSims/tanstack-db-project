-- First drop any triggers that depend on these columns
DROP TRIGGER IF EXISTS sync_todo_user_ids_trigger ON projects;

-- Drop foreign key constraints
ALTER TABLE "projects"
DROP CONSTRAINT IF EXISTS "projects_owner_id_users_id_fk";

-- Drop the obsolete columns
ALTER TABLE "projects"
DROP COLUMN IF EXISTS "shared_user_ids";

ALTER TABLE "projects"
DROP COLUMN IF EXISTS "owner_id";