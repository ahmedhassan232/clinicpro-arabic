ALTER TABLE patients
  ADD COLUMN IF NOT EXISTS branch_id integer;

DO $$
BEGIN
  ALTER TABLE patients
    ADD CONSTRAINT patients_branch_id_branches_id_fk
    FOREIGN KEY (branch_id) REFERENCES branches(id);
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS patients_branch_idx ON patients (organization_id, branch_id);
