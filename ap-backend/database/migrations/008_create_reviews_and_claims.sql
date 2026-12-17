-- Migration: 008_create_reviews_and_claims
-- Description: Create product reviews, service center reviews and warranty claims tables
-- Date: 2026-12-10

CREATE TABLE IF NOT EXISTS product_reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  rating TINYINT NOT NULL,
  title VARCHAR(255),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_review_product_user (product_id, user_id),
  KEY idx_review_product (product_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_center_reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  service_center_id INT NOT NULL,
  user_id INT NOT NULL,
  repair_id INT UNIQUE,
  rating TINYINT NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (service_center_id) REFERENCES service_centers(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id) ON DELETE SET NULL,
  KEY idx_review_center (service_center_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS warranty_claims (
  id INT PRIMARY KEY AUTO_INCREMENT,
  warranty_id INT NOT NULL,
  user_id INT NOT NULL,
  issue_description TEXT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  repair_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (warranty_id) REFERENCES warranties(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id) ON DELETE SET NULL,
  KEY idx_claim_user (user_id, created_at),
  KEY idx_claim_warranty (warranty_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
