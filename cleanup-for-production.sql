-- Production Database Cleanup Script
-- This script removes all demo users and keeps only the admin user
-- with the new credentials: +254722241745 / password123

-- First, remove all existing users except the admin we want to keep
DELETE FROM users WHERE phone != '+254722241745';
DELETE FROM farmers WHERE user_phone != '+254722241745';
DELETE FROM customers WHERE user_phone != '+254722241745';
DELETE FROM drivers WHERE user_phone != '+254722241745';

-- Update or insert the admin user with new credentials
-- Assuming you have a way to hash passwords (usually done in application layer)
-- For now, using placeholder for password hash - replace with actual hashed password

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
    '$2b$10$placeholder_password_hash_for_password123', -- Replace with actual hash
    'Admin',
    'User',
    'admin@zuasoko.com',
    'ADMIN',
    'Nairobi',
    true,
    true,
    NOW(),
    NOW()
) 
ON CONFLICT (phone) DO UPDATE SET
    password_hash = EXCLUDED.password_hash,
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    email = EXCLUDED.email,
    role = EXCLUDED.role,
    county = EXCLUDED.county,
    verified = EXCLUDED.verified,
    registration_fee_paid = EXCLUDED.registration_fee_paid,
    updated_at = NOW();

-- Clean up any orphaned data from related tables
DELETE FROM consignments WHERE farmer_id NOT IN (SELECT id FROM users WHERE role = 'FARMER');
DELETE FROM orders WHERE customer_id NOT IN (SELECT id FROM users WHERE role = 'CUSTOMER');
DELETE FROM cart_items WHERE user_id NOT IN (SELECT id FROM users);
DELETE FROM user_sessions WHERE user_id NOT IN (SELECT id FROM users);

-- Reset any auto-increment counters if needed
-- ALTER SEQUENCE users_id_seq RESTART WITH 1;

COMMIT;
