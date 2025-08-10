-- =============================================================================
-- ZUASOKO MARKETPLACE - POSTGRESQL DATABASE DUMP
-- =============================================================================
-- Production-ready PostgreSQL schema for shared hosting deployment
-- Generated: 2025-08-10
-- Database: zuasoko_production
-- Compatible with: PostgreSQL 12+
-- =============================================================================

-- Start transaction
BEGIN;

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =============================================================================
-- USERS TABLE
-- =============================================================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
    county VARCHAR(100),
    verified BOOLEAN DEFAULT FALSE,
    registration_fee_paid BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add constraints and indexes for users table
ALTER TABLE users ADD CONSTRAINT chk_users_role 
    CHECK (role IN ('ADMIN', 'FARMER', 'CUSTOMER', 'DRIVER'));

CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_county ON users(county);
CREATE INDEX idx_users_verified ON users(verified);

-- =============================================================================
-- PRODUCTS TABLE
-- =============================================================================
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price > 0),
    unit VARCHAR(20) NOT NULL,
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    farmer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    stock_quantity INTEGER DEFAULT 0 CHECK (stock_quantity >= 0),
    status VARCHAR(20) DEFAULT 'available',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add constraints and indexes for products table
ALTER TABLE products ADD CONSTRAINT chk_products_status 
    CHECK (status IN ('available', 'out_of_stock', 'discontinued', 'pending'));

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_farmer_id ON products(farmer_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_created_at ON products(created_at);

-- =============================================================================
-- ADDITIONAL TABLES FOR FUTURE EXPANSION
-- =============================================================================

-- Orders table for managing customer orders
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount > 0),
    status VARCHAR(20) DEFAULT 'pending',
    delivery_address TEXT,
    delivery_phone VARCHAR(20),
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE orders ADD CONSTRAINT chk_orders_status 
    CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'));

ALTER TABLE orders ADD CONSTRAINT chk_orders_payment_status 
    CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded'));

CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Order items table for managing individual items in orders
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price > 0),
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- Categories table for better organization
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Subcategories table
CREATE TABLE subcategories (
    id SERIAL PRIMARY KEY,
    category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_subcategories_category_id ON subcategories(category_id);

-- =============================================================================
-- FUNCTIONS AND TRIGGERS
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for automatic updated_at updates
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- INITIAL DATA
-- =============================================================================

-- Insert default categories
INSERT INTO categories (name, description, active) VALUES 
('Vegetables', 'Fresh vegetables and leafy greens', true),
('Fruits', 'Fresh fruits and seasonal produce', true),
('Grains', 'Cereals, maize, rice and other grains', true),
('Legumes', 'Beans, peas and other legumes', true);

-- Insert subcategories
INSERT INTO subcategories (category_id, name, description, active) VALUES 
(1, 'Leafy Greens', 'Spinach, kale, lettuce and other leafy vegetables', true),
(1, 'Root Vegetables', 'Potatoes, carrots, onions and root vegetables', true),
(1, 'Tomatoes', 'Fresh tomatoes and tomato varieties', true),
(2, 'Citrus', 'Oranges, lemons, limes and citrus fruits', true),
(2, 'Stone Fruits', 'Mangoes, avocados and stone fruits', true),
(3, 'Maize', 'Corn and maize products', true),
(3, 'Rice', 'Rice varieties and products', true),
(4, 'Beans', 'Common beans and bean varieties', true);

-- Insert admin user with bcrypt hashed password for 'password123'
-- Password hash generated with bcrypt rounds=10 for 'password123'
INSERT INTO users (
    phone, 
    password_hash, 
    first_name, 
    last_name, 
    email, 
    role, 
    county, 
    verified, 
    registration_fee_paid,
    created_at,
    updated_at
) VALUES (
    '+254722241745',
    '$2b$10$CwTycUXWue0Thq9StjUM0uyhHS5KQGRlkbCntpVbuXO4K25Rvjkni', -- password123
    'Admin',
    'User',
    'admin@zuasoko.com',
    'ADMIN',
    'Nairobi',
    true,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Insert sample products using the admin user as farmer
INSERT INTO products (
    name, 
    description, 
    price, 
    unit, 
    category, 
    subcategory, 
    farmer_id, 
    stock_quantity,
    status,
    created_at,
    updated_at
) VALUES 
(
    'Fresh Tomatoes',
    'Organic red tomatoes, freshly harvested from our farm in Nakuru. Perfect for cooking and salads.',
    120.00,
    'kg',
    'Vegetables',
    'Tomatoes',
    1, -- admin user ID
    50,
    'available',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'Sweet Potatoes',
    'Orange sweet potatoes, high quality and naturally grown. Rich in vitamins and perfect for roasting.',
    80.00,
    'kg',
    'Vegetables',
    'Root Vegetables',
    1, -- admin user ID
    30,
    'available',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'Fresh Spinach',
    'Locally grown spinach bunches, perfect for healthy meals. Harvested daily for maximum freshness.',
    50.00,
    'bunch',
    'Vegetables',
    'Leafy Greens',
    1, -- admin user ID
    25,
    'available',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'Organic Carrots',
    'Fresh carrots direct from our organic farm. Sweet, crunchy and perfect for cooking or snacking.',
    90.00,
    'kg',
    'Vegetables',
    'Root Vegetables',
    1, -- admin user ID
    40,
    'available',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'Fresh Avocados',
    'Premium Hass avocados, perfectly ripe and ready to eat. Rich in healthy fats and nutrients.',
    200.00,
    'kg',
    'Fruits',
    'Stone Fruits',
    1, -- admin user ID
    20,
    'available',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- =============================================================================
-- GRANT PERMISSIONS (adjust based on your hosting setup)
-- =============================================================================

-- Note: Uncomment and modify these based on your shared hosting database user
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_db_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_db_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO your_db_user;

-- =============================================================================
-- VIEWS FOR COMMON QUERIES
-- =============================================================================

-- View for products with farmer information
CREATE VIEW products_with_farmers AS
SELECT 
    p.id,
    p.name,
    p.description,
    p.price,
    p.unit,
    p.category,
    p.subcategory,
    p.stock_quantity,
    p.status,
    p.created_at,
    p.updated_at,
    u.first_name || ' ' || u.last_name AS farmer_name,
    u.phone AS farmer_phone,
    u.county AS farmer_county,
    u.email AS farmer_email
FROM products p
LEFT JOIN users u ON p.farmer_id = u.id
WHERE p.status = 'available';

-- View for user statistics
CREATE VIEW user_stats AS
SELECT 
    role,
    COUNT(*) as total_count,
    COUNT(CASE WHEN verified = true THEN 1 END) as verified_count,
    COUNT(CASE WHEN registration_fee_paid = true THEN 1 END) as paid_count
FROM users 
GROUP BY role;

-- =============================================================================
-- CLEANUP AND OPTIMIZATION
-- =============================================================================

-- Analyze tables for query optimization
ANALYZE users;
ANALYZE products;
ANALYZE orders;
ANALYZE order_items;
ANALYZE categories;
ANALYZE subcategories;

-- Commit transaction
COMMIT;

-- =============================================================================
-- POST-DEPLOYMENT VERIFICATION QUERIES
-- =============================================================================

-- Uncomment these to verify the deployment:

-- SELECT 'Users table created successfully' as status, COUNT(*) as user_count FROM users;
-- SELECT 'Products table created successfully' as status, COUNT(*) as product_count FROM products;
-- SELECT 'Categories created successfully' as status, COUNT(*) as category_count FROM categories;

-- Test admin login:
-- SELECT 
--     first_name, 
--     last_name, 
--     email, 
--     role, 
--     verified,
--     registration_fee_paid 
-- FROM users 
-- WHERE phone = '+254722241745';

-- Test products query:
-- SELECT 
--     name, 
--     price, 
--     unit, 
--     category, 
--     farmer_name,
--     farmer_county
-- FROM products_with_farmers 
-- ORDER BY created_at DESC;

-- =============================================================================
-- NOTES FOR SHARED HOSTING DEPLOYMENT
-- =============================================================================

/*
1. ENVIRONMENT VARIABLES:
   Update your .env file with the shared host database credentials:
   DATABASE_URL=postgresql://username:password@host:port/database_name

2. CONNECTION POOL:
   For shared hosting, consider using connection pooling:
   DATABASE_URL=postgresql://username:password@host:port/database_name?max_connections=10

3. SSL/TLS:
   Most shared hosts require SSL. Add to connection string:
   DATABASE_URL=postgresql://username:password@host:port/database_name?sslmode=require

4. BACKUP STRATEGY:
   Regular backups are essential. Set up automated backups if available.

5. MONITORING:
   Monitor database performance and query execution times.

6. SECURITY:
   - Ensure strong passwords for all database users
   - Limit database user permissions to only what's needed
   - Never expose database credentials in client-side code

7. SCALING CONSIDERATIONS:
   - Add indexes as data grows
   - Consider partitioning for large tables
   - Monitor query performance and optimize as needed
*/

-- End of file
