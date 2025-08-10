import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function fixAdminUser() {
  try {
    console.log('🔧 Fixing admin user password...');
    
    const db = await open({
      filename: 'zuasoko.db',
      driver: sqlite3.Database
    });
    
    // Hash the correct password
    const passwordHash = await bcrypt.hash('password123', 10);
    console.log('🔐 Password hashed successfully');
    
    // Update admin user
    const result = await db.run(`
      UPDATE users 
      SET password_hash = ? 
      WHERE phone = '+254722241745'
    `, [passwordHash]);
    
    console.log('✅ Admin user password updated:', result);
    
    // Verify the update
    const user = await db.get('SELECT phone, first_name, last_name, role FROM users WHERE phone = ?', ['+254722241745']);
    console.log('👤 Admin user verified:', user);
    
    // Test password verification
    const testUser = await db.get('SELECT * FROM users WHERE phone = ?', ['+254722241745']);
    const isValid = await bcrypt.compare('password123', testUser.password_hash);
    console.log('🔑 Password test result:', isValid);
    
    await db.close();
    console.log('✅ Admin user fix completed');
    
  } catch (error) {
    console.error('❌ Error fixing admin user:', error);
  }
}

fixAdminUser();
