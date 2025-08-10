import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database instance
let db = null;

// Initialize database
export async function initDatabase() {
  if (db) return db;

  try {
    db = await open({
      filename: path.join(__dirname, 'zuasoko.db'),
      driver: sqlite3.Database
    });

    // Create users table if it doesn't exist
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT NOT NULL DEFAULT 'CUSTOMER',
        county TEXT,
        verified BOOLEAN DEFAULT false,
        registration_fee_paid BOOLEAN DEFAULT false,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create products table for real data
    await db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        unit TEXT NOT NULL,
        category TEXT NOT NULL,
        subcategory TEXT,
        farmer_id INTEGER,
        stock_quantity INTEGER DEFAULT 0,
        status TEXT DEFAULT 'available',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (farmer_id) REFERENCES users(id)
      )
    `);

    // Check if admin user exists
    const adminUser = await db.get('SELECT * FROM users WHERE phone = ?', ['+254722241745']);
    
    if (!adminUser) {
      // Create admin user with hashed password
      const passwordHash = await bcrypt.hash('password123', 10);
      
      await db.run(`
        INSERT INTO users (
          phone, password_hash, first_name, last_name, email, role, county, verified, registration_fee_paid
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        '+254722241745',
        passwordHash,
        'Admin',
        'User',
        'admin@zuasoko.com',
        'ADMIN',
        'Nairobi',
        1,
        1
      ]);
      
      console.log('✅ Admin user created in database');
    } else {
      console.log('✅ Admin user already exists in database');
    }

    console.log('✅ Database initialized successfully');
    return db;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

// Get database instance
export async function getDatabase() {
  if (!db) {
    await initDatabase();
  }
  return db;
}

// Authenticate user
export async function authenticateUser(phone, password) {
  try {
    console.log('🔐 Authentication attempt:', { phone, passwordProvided: !!password });

    const database = await getDatabase();

    // Normalize phone number
    let normalizedPhone = phone;
    if (phone.startsWith('0')) {
      normalizedPhone = '+254' + phone.substring(1);
    } else if (!phone.startsWith('+254')) {
      normalizedPhone = '+254' + phone;
    }

    console.log('📱 Phone normalization:', { original: phone, normalized: normalizedPhone });

    const user = await database.get('SELECT * FROM users WHERE phone = ?', [normalizedPhone]);

    console.log('👤 User lookup result:', {
      userFound: !!user,
      userId: user?.id,
      userPhone: user?.phone,
      userRole: user?.role
    });

    if (!user) {
      console.log('❌ No user found with phone:', normalizedPhone);
      return null;
    }

    // Check password
    console.log('🔒 Comparing passwords...');
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    console.log('🔑 Password validation result:', { isValid: isValidPassword });

    if (!isValidPassword) {
      console.log('❌ Invalid password for user:', user.phone);
      return null;
    }

    console.log('✅ Authentication successful for user:', user.phone);

    // Return user without password hash
    const { password_hash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  } catch (error) {
    console.error('❌ Authentication error:', error);
    return null;
  }
}

// Get user by ID
export async function getUserById(id) {
  try {
    const database = await getDatabase();
    const user = await database.get('SELECT * FROM users WHERE id = ?', [id]);
    
    if (user) {
      const { password_hash, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    
    return null;
  } catch (error) {
    console.error('Get user error:', error);
    return null;
  }
}

// Get products from database
export async function getProducts() {
  try {
    const database = await getDatabase();
    
    const products = await database.all(`
      SELECT 
        p.*,
        u.first_name || ' ' || u.last_name as farmer_name,
        u.county as farmer_county,
        u.phone as farmer_phone
      FROM products p
      LEFT JOIN users u ON p.farmer_id = u.id
      WHERE p.status = 'available'
      ORDER BY p.created_at DESC
    `);
    
    return products.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      pricePerUnit: product.price,
      price_per_unit: product.price,
      unit: product.unit,
      category: product.category,
      subcategory: product.subcategory,
      farmer_name: product.farmer_name,
      farmer_county: product.farmer_county,
      farmer: {
        id: product.farmer_id,
        name: product.farmer_name,
        phone: product.farmer_phone,
        location: product.farmer_county,
        user: {
          firstName: product.farmer_name?.split(' ')[0],
          lastName: product.farmer_name?.split(' ')[1] || ''
        }
      },
      images: [],
      availability: product.status,
      status: product.status,
      stock: product.stock_quantity,
      stockQuantity: product.stock_quantity,
      stock_quantity: product.stock_quantity,
      createdAt: product.created_at
    }));
  } catch (error) {
    console.error('Get products error:', error);
    return [];
  }
}

// Create sample products if none exist
export async function seedProducts() {
  try {
    const database = await getDatabase();
    
    // Check if products exist
    const existingProducts = await database.get('SELECT COUNT(*) as count FROM products');
    
    if (existingProducts.count === 0) {
      // Get admin user ID
      const adminUser = await database.get('SELECT id FROM users WHERE role = "ADMIN"');
      
      if (adminUser) {
        const sampleProducts = [
          {
            name: 'Fresh Tomatoes',
            description: 'Organic red tomatoes, freshly harvested',
            price: 120,
            unit: 'kg',
            category: 'Vegetables',
            subcategory: 'Leafy Greens',
            farmer_id: adminUser.id,
            stock_quantity: 50
          },
          {
            name: 'Sweet Potatoes',
            description: 'Orange sweet potatoes, high quality',
            price: 80,
            unit: 'kg',
            category: 'Vegetables',
            subcategory: 'Root Vegetables',
            farmer_id: adminUser.id,
            stock_quantity: 30
          }
        ];
        
        for (const product of sampleProducts) {
          await database.run(`
            INSERT INTO products (name, description, price, unit, category, subcategory, farmer_id, stock_quantity)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            product.name,
            product.description,
            product.price,
            product.unit,
            product.category,
            product.subcategory,
            product.farmer_id,
            product.stock_quantity
          ]);
        }
        
        console.log('✅ Sample products created');
      }
    }
  } catch (error) {
    console.error('Seed products error:', error);
  }
}

export default {
  initDatabase,
  getDatabase,
  authenticateUser,
  getUserById,
  getProducts,
  seedProducts
};
