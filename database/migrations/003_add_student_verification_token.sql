USE meralis_db;

ALTER TABLE students
  ADD COLUMN IF NOT EXISTS verification_token_hash VARCHAR(128) NULL AFTER address,
  ADD COLUMN IF NOT EXISTS id_generated_at TIMESTAMP NULL AFTER verification_token_hash;

CREATE INDEX idx_students_verification_token_hash
  ON students (verification_token_hash);
