USE meralis_db;

CREATE TABLE IF NOT EXISTS student_documents (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id INT UNSIGNED NOT NULL,
  document_name VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  document_category ENUM(
    'Academic Certificates',
    'Identity Documents',
    'Admission Documents',
    'Other Documents'
  ) NOT NULL DEFAULT 'Other Documents',
  mime_type VARCHAR(100) NOT NULL,
  file_size INT UNSIGNED NOT NULL,
  storage_path VARCHAR(500) NOT NULL,
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_docs_student_id (student_id),
  KEY idx_docs_category (document_category),
  CONSTRAINT fk_student_documents_student
    FOREIGN KEY (student_id) REFERENCES students (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
