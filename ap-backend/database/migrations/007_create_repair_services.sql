-- Migration: 007_create_repair_services
-- Description: Create repair_services table (hired service center jobs)
-- Date: 2026-12-10

CREATE TABLE IF NOT EXISTS repair_services (
  id INT PRIMARY KEY AUTO_INCREMENT,
  repair_id INT NOT NULL,
  service_type ENUM('self-repair', 'standard', 'premium', 'pickup-delivery') DEFAULT 'standard',
  service_center_id INT NOT NULL,
  technician_id INT,
  hired_at DATETIME,
  estimated_completion DATETIME,
  service_cost DECIMAL(10, 2) DEFAULT 0,
  pickup_included BOOLEAN DEFAULT false,
  delivery_included BOOLEAN DEFAULT false,
  pickup_address TEXT,
  delivery_address TEXT,
  pickup_scheduled_date DATETIME,
  delivery_scheduled_date DATETIME,
  status ENUM('pending', 'scheduled', 'in-service', 'completed', 'cancelled') DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id),
  FOREIGN KEY (service_center_id) REFERENCES service_centers(id),
  FOREIGN KEY (technician_id) REFERENCES users(id),
  KEY idx_repair_service (repair_id),
  KEY idx_service_center_service (service_center_id, status),
  KEY idx_service_status (status, created_at),
  KEY idx_service_technician (technician_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
