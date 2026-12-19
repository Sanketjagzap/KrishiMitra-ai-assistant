-- ============================================================================
-- KrishiMitra Database Schema (MySQL 8+)
-- Multilingual MCP-Based AI Farmer Assistant
-- ============================================================================

CREATE DATABASE IF NOT EXISTS krishimitra_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE krishimitra_db;

-- ----------------------------------------------------------------------------
-- 1. Users
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NULL UNIQUE,
  phone VARCHAR(24) NULL,
  preferred_language ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  role ENUM('farmer', 'agronomist', 'admin') NOT NULL DEFAULT 'farmer',
  location VARCHAR(160) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_users_language (preferred_language),
  INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Crops
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS crops (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_name VARCHAR(100) NOT NULL,
  local_name_hi VARCHAR(120) NULL,
  local_name_mr VARCHAR(120) NULL,
  scientific_name VARCHAR(140) NULL,
  season VARCHAR(100) NOT NULL,
  soil_type VARCHAR(180) NULL,
  water_requirement VARCHAR(180) NULL,
  growing_duration_days VARCHAR(60) NULL,
  description TEXT NOT NULL,
  language_code ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  verification_status ENUM('verified', 'needs_review', 'sample') NOT NULL DEFAULT 'sample',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_crops_name_lang (crop_name, language_code),
  INDEX idx_crops_name (crop_name),
  INDEX idx_crops_season (season),
  INDEX idx_crops_language (language_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Crop Diseases
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS crop_diseases (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id INT UNSIGNED NULL,
  disease_name VARCHAR(160) NOT NULL,
  disease_type ENUM('fungal', 'bacterial', 'viral', 'physiological', 'nutrient_deficiency', 'other') NOT NULL DEFAULT 'other',
  symptoms TEXT NOT NULL,
  causes TEXT NULL,
  prevention TEXT NULL,
  treatment_guidance TEXT NOT NULL,
  severity ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  expert_verification_required TINYINT(1) NOT NULL DEFAULT 1,
  language_code ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  verification_status ENUM('verified', 'needs_review', 'sample') NOT NULL DEFAULT 'sample',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_diseases_crop (crop_id),
  INDEX idx_diseases_name (disease_name),
  INDEX idx_diseases_type (disease_type),
  INDEX idx_diseases_severity (severity),
  INDEX idx_diseases_language (language_code),
  CONSTRAINT fk_diseases_crop
    FOREIGN KEY (crop_id) REFERENCES crops(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Fertilizers
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fertilizers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id INT UNSIGNED NULL,
  fertilizer_name VARCHAR(160) NOT NULL,
  fertilizer_type ENUM('organic', 'bio', 'mineral', 'micronutrient', 'soil_amendment') NOT NULL DEFAULT 'organic',
  primary_nutrients VARCHAR(180) NOT NULL,
  application_stage VARCHAR(180) NULL,
  application_method TEXT NULL,
  safety_notes TEXT NULL,
  notes TEXT NULL,
  language_code ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  verification_status ENUM('verified', 'needs_review', 'sample') NOT NULL DEFAULT 'sample',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_fertilizers_crop (crop_id),
  INDEX idx_fertilizers_name (fertilizer_name),
  INDEX idx_fertilizers_type (fertilizer_type),
  INDEX idx_fertilizers_language (language_code),
  CONSTRAINT fk_fertilizers_crop
    FOREIGN KEY (crop_id) REFERENCES crops(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Pest Information
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pest_information (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id INT UNSIGNED NULL,
  pest_name VARCHAR(160) NOT NULL,
  symptoms TEXT NOT NULL,
  identification_notes TEXT NULL,
  cultural_control TEXT NULL,
  biological_control TEXT NULL,
  monitoring_advice TEXT NULL,
  safety_warning TEXT NULL,
  language_code ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  verification_status ENUM('verified', 'needs_review', 'sample') NOT NULL DEFAULT 'sample',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_pests_crop (crop_id),
  INDEX idx_pests_name (pest_name),
  INDEX idx_pests_language (language_code),
  CONSTRAINT fk_pests_crop
    FOREIGN KEY (crop_id) REFERENCES crops(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Weather Guidance
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS weather_guidance (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id INT UNSIGNED NULL,
  condition_type ENUM('heavy_rain', 'drought', 'heatwave', 'cold_wave', 'high_humidity', 'frost', 'wind', 'normal') NOT NULL DEFAULT 'normal',
  title VARCHAR(180) NOT NULL,
  advisory TEXT NOT NULL,
  precautions TEXT NULL,
  season VARCHAR(100) NULL,
  language_code ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  verification_status ENUM('verified', 'needs_review', 'sample') NOT NULL DEFAULT 'sample',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_weather_crop (crop_id),
  INDEX idx_weather_condition (condition_type),
  INDEX idx_weather_language (language_code),
  CONSTRAINT fk_weather_crop
    FOREIGN KEY (crop_id) REFERENCES crops(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Farming Recommendations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farming_recommendations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  crop_id INT UNSIGNED NULL,
  disease_id INT UNSIGNED NULL,
  pest_id INT UNSIGNED NULL,
  problem_summary VARCHAR(220) NOT NULL,
  recommendation_title VARCHAR(200) NOT NULL,
  recommendation_text TEXT NOT NULL,
  category ENUM('disease', 'pest', 'nutrient', 'irrigation', 'weather', 'soil', 'general') NOT NULL DEFAULT 'general',
  confidence_note VARCHAR(255) NULL,
  expert_consultation_required TINYINT(1) NOT NULL DEFAULT 1,
  language_code ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  verification_status ENUM('verified', 'needs_review', 'sample') NOT NULL DEFAULT 'sample',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_rec_crop (crop_id),
  INDEX idx_rec_disease (disease_id),
  INDEX idx_rec_pest (pest_id),
  INDEX idx_rec_category (category),
  INDEX idx_rec_language (language_code),
  CONSTRAINT fk_rec_crop
    FOREIGN KEY (crop_id) REFERENCES crops(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_rec_disease
    FOREIGN KEY (disease_id) REFERENCES crop_diseases(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_rec_pest
    FOREIGN KEY (pest_id) REFERENCES pest_information(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Farmer Queries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS farmer_queries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL,
  conversation_id VARCHAR(64) NOT NULL,
  user_question TEXT NOT NULL,
  detected_language ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  response_language ENUM('en', 'hi', 'mr') NOT NULL DEFAULT 'en',
  ai_response MEDIUMTEXT NOT NULL,
  tools_used JSON NULL,
  matched_records_count INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('answered', 'insufficient_data', 'error', 'api_key_missing') NOT NULL DEFAULT 'answered',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_queries_user (user_id),
  INDEX idx_queries_conversation (conversation_id),
  INDEX idx_queries_response_lang (response_language),
  INDEX idx_queries_detected_lang (detected_language),
  INDEX idx_queries_status (status),
  INDEX idx_queries_created_at (created_at),
  CONSTRAINT fk_queries_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
