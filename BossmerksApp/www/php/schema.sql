CREATE DATABASE IF NOT EXISTS bossmerksph_db
CHARACTER SET utf8mb4 -- UTF-8
COLLATE utf8mb4_unicode_ci; -- UTF-8 and case-insensitive data
USE bossmerksph_db;

CREATE TABLE IF NOT EXISTS admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NULL,
    username VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin') NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CUSTOMER TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS customer (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255),
    phone_number VARCHAR(20) NOT NULL,
    address TEXT
);

-- ============================================
-- PRODUCTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,

    product_type ENUM(
        'Standard Jersey',
        'Reversible Jersey',
        'Warmer Jersey',
        'T-Shirt',
        'Polo Shirt',
        'Shorts',
        'Banner',
        'Minidress',
        'Coach'
    ) NOT NULL,

    unit_cost DECIMAL(10,2) NOT NULL
);

-- ============================================
-- DESIGN TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS design (
    design_id INT AUTO_INCREMENT PRIMARY KEY,
    player_name VARCHAR(150),
    player_number VARCHAR(10),
    color VARCHAR(7) NOT NULL,

    pattern_type ENUM(
        'Plain',
        'Geometric',
        'Abstract/Fluid',
        'Gradient',
        'Thematic',
        'Custom'
    ) NOT NULL,

    logo_picture1 VARCHAR(255),
    logo_picture2 VARCHAR(255),
    logo_picture3 VARCHAR(255),
    reference_picture VARCHAR(255)
);

-- ============================================
-- COMPOSITION TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS composition (
    composition_id INT AUTO_INCREMENT PRIMARY KEY,

    fabric ENUM(
        '160GSM US Polydex',
        '200GSM US Polydex',
        '220GSM US Polydex',
        'Aircool',
        'Semi-Aircool',
        'Dri-Fit'
    ) NOT NULL,

    gender ENUM(
        'Male',
        'Female',
        'Unisex'
    ) NOT NULL,

    size ENUM(
        'XS',
        'S',
        'M',
        'L',
        'XL',
        '2XL',
        '3XL',
        '4XL'
    ) NOT NULL,

    sleeves ENUM(
        'Sando',
        'Short',
        'Long'
    ),

    neckline ENUM(
        'Roundneck',
        'V-Neck'
    ),

    back_cut ENUM(
        'Normal',
        'NBA'
    ),

    linings ENUM(
        'Plain',
        'Striped',
        'Double-Striped'
    ),

    side_panel ENUM(
        'Plain',
        'Pattern Matching',
        'Straight Block',
        'Flared Wedge',
        'Contour Wave',
        'Truncated Panel'
    ),

    collar ENUM(
        'Chinese',
        'Knitted',
        'Custom'
    ),

    closure ENUM(
        'Button',
        'Snap Button',
        'Zipper'
    ),

    additional_cost DECIMAL(10,2) NOT NULL DEFAULT 0.00
);

-- ============================================
-- ORDERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,

    status ENUM(
        'Pending',
        'In Progress',
        'Ready',
        'Completed',
        'Cancelled'
    ) NOT NULL DEFAULT 'Pending',

    comments TEXT,
    CONSTRAINT fk_orders_customer
    FOREIGN KEY (customer_id)
        REFERENCES customer(customer_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================
-- ITEMS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    design_id INT NOT NULL,
    composition_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_cost DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,

    CONSTRAINT fk_items_order
        FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_items_product
        FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_items_design
        FOREIGN KEY (design_id)
        REFERENCES design(design_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_items_composition
        FOREIGN KEY (composition_id)
        REFERENCES composition(composition_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);
