-- Add proper foreign key constraints for updates table relationships
ALTER TABLE updates 
ADD CONSTRAINT updates_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE updates 
ADD CONSTRAINT updates_project_id_fkey 
FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;

ALTER TABLE comments 
ADD CONSTRAINT comments_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE comments 
ADD CONSTRAINT comments_update_id_fkey 
FOREIGN KEY (update_id) REFERENCES updates(id) ON DELETE CASCADE;

ALTER TABLE reactions 
ADD CONSTRAINT reactions_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE reactions 
ADD CONSTRAINT reactions_update_id_fkey 
FOREIGN KEY (update_id) REFERENCES updates(id) ON DELETE CASCADE;

ALTER TABLE projects 
ADD CONSTRAINT projects_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
