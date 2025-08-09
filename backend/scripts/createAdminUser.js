const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' });

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aitaskmanager';

async function createAdminUser() {
  const client = new MongoClient(uri);
  
  try {
    console.log('Connecting to MongoDB...');
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db();
    console.log('Database name:', db.databaseName);
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Admin@123', salt);
    
    // Admin user data
    const adminUser = {
      email: 'admin@aitm.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Insert the admin user
    const result = await db.collection('admins').insertOne(adminUser);
    
    console.log('✅ Admin user created successfully');
    console.log('Inserted ID:', result.insertedId);
    console.log('Email:', adminUser.email);
    console.log('Password: Admin@123');
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    await client.close();
    console.log('\nConnection closed');
  }
}

createAdminUser().catch(console.error);
