CREATE DATABASE IF NOT EXISTS meralis_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE meralis_db;

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id VARCHAR(20) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  gender ENUM('Female', 'Male', 'Non-binary', 'Prefer not to say') NOT NULL,
  date_of_birth DATE NOT NULL,
  department VARCHAR(100) NOT NULL,
  course VARCHAR(120) NOT NULL,
  year_of_study TINYINT UNSIGNED NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_students_student_id (student_id),
  UNIQUE KEY uq_students_email (email),
  KEY idx_students_department (department),
  KEY idx_students_gender (gender),
  KEY idx_students_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
