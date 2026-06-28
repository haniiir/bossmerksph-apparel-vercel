CREATE DATABASE IF NOT EXISTS bossmerksph_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bossmerksph_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NULL,
  username VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  email_verified TINYINT(1) NOT NULL DEFAULT 0,
  verification_code VARCHAR(10) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(80) NOT NULL UNIQUE,
  base_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  description TEXT NULL
);

CREATE TABLE IF NOT EXISTS fabrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fabric_name VARCHAR(80) NOT NULL UNIQUE,
  description TEXT NULL
);

CREATE TABLE IF NOT EXISTS design_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NULL,
  fabric_id INT NULL,
  preferred_colors VARCHAR(120) NULL,
  design_brief TEXT NOT NULL,
  ai_prompt TEXT NULL,
  status ENUM('submitted','mockup_review','quotation_sent','approved','in_production','completed','cancelled') DEFAULT 'submitted',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  FOREIGN KEY (fabric_id) REFERENCES fabrics(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  design_request_id INT NULL,
  quantity INT NOT NULL DEFAULT 1,
  quoted_price DECIMAL(10,2) NULL,
  payment_status ENUM('unpaid','partial','paid') DEFAULT 'unpaid',
  production_status ENUM('pending','printing','sewing','quality_check','ready_for_pickup','released') DEFAULT 'pending',
  target_deadline DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (design_request_id) REFERENCES design_requests(id) ON DELETE SET NULL
);

INSERT INTO products (product_name, base_price, description) VALUES
('Basketball jersey', 650.00, 'Full sublimation jersey for teams and leagues'),
('Volleyball jersey', 620.00, 'Lightweight jersey for sports teams'),
('Polo shirt', 550.00, 'Organization and corporate polo shirt'),
('T-shirt', 420.00, 'Custom round neck event shirt'),
('Hoodie', 980.00, 'Custom sublimation hoodie'),
('Jacket', 1150.00, 'Premium sublimation jacket')
ON DUPLICATE KEY UPDATE product_name = product_name;

INSERT INTO fabrics (fabric_name, description) VALUES
('Dry fit', 'Light and breathable sportswear fabric'),
('Microfiber', 'Smooth fabric with clean print output'),
('Honeycomb', 'Textured activewear fabric'),
('Lacoste', 'Common fabric for polo shirts and uniforms')
ON DUPLICATE KEY UPDATE fabric_name = fabric_name;
