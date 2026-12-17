-- Migration: 004_create_repair_tables
-- Description: Create repair request, warranty, and service center tables
-- Date: 2026-12-08

CREATE TABLE IF NOT EXISTS warranties (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  warranty_type ENUM('standard', 'extended', 'premium') DEFAULT 'standard',
  warranty_period INT NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  status ENUM('active', 'expired', 'claimed') DEFAULT 'active',
  coverage TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  KEY idx_user_warranty (user_id, end_date),
  KEY idx_product_warranty (product_id, status),
  KEY idx_warranty_status (status, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_centers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500) NOT NULL,
  city VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  opening_hours JSON,
  services JSON,
  manager_id INT,
  rating DECIMAL(3, 2) DEFAULT 0,
  review_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_id) REFERENCES users(id),
  KEY idx_city (city, is_active),
  KEY idx_location (latitude, longitude),
  FULLTEXT INDEX idx_search (name, address, city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS repair_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  warranty_id INT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  service_center_id INT,
  issue_description TEXT NOT NULL,
  issue_category ENUM('hardware', 'software', 'damage', 'malfunction', 'other') NOT NULL,
  images JSON,
  status ENUM('pending', 'accepted', 'in_progress', 'completed', 'rejected') DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  estimated_completion_date DATETIME,
  actual_completion_date DATETIME,
  repair_cost DECIMAL(10, 2),
  repair_notes TEXT,
  is_encrypted BOOLEAN DEFAULT true,
  encrypted_data LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (warranty_id) REFERENCES warranties(id),
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (service_center_id) REFERENCES service_centers(id),
  KEY idx_user_repair (user_id, status),
  KEY idx_repair_status (status, created_at),
  KEY idx_warranty_repair (warranty_id, status),
  KEY idx_priority (priority),
  KEY idx_service_center (service_center_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS repair_timelines (
  id INT PRIMARY KEY AUTO_INCREMENT,
  repair_id INT NOT NULL,
  status_change ENUM('submitted', 'reviewed', 'approved', 'rejected', 
                      'in_progress', 'waiting_parts', 'testing', 
                      'completed', 'delivered', 'cancelled') NOT NULL,
  description TEXT,
  notes TEXT,
  updated_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id),
  KEY idx_repair_timeline (repair_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS privacy_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  repair_id INT NOT NULL,
  user_id INT NOT NULL,
  action ENUM('view', 'access', 'encrypt', 'decrypt', 'share') NOT NULL,
  accessed_by_user_id INT,
  accessed_by_role ENUM('admin', 'technician', 'customer_service') NOT NULL,
  field_accessed VARCHAR(255),
  accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(45),
  user_agent TEXT,
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (accessed_by_user_id) REFERENCES users(id),
  KEY idx_repair_logs (repair_id, accessed_at),
  KEY idx_user_logs (user_id, accessed_at),
  KEY idx_action (action, accessed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
