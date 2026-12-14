USE meralis_db;

CREATE TABLE IF NOT EXISTS student_audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id INT UNSIGNED NULL,
  student_identifier VARCHAR(30) NULL,
  action VARCHAR(50) NOT NULL,
  description VARCHAR(255) NOT NULL,
  old_values JSON NULL,
  new_values JSON NULL,
  performed_by VARCHAR(80) NOT NULL DEFAULT 'Administrator',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_student_id (student_id),
  KEY idx_audit_student_identifier (student_identifier),
  KEY idx_audit_action (action),
  KEY idx_audit_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
