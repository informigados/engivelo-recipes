ALTER TABLE project_task
  ADD COLUMN status text NOT NULL DEFAULT 'open'
  CHECK (status IN ('open', 'done'));
