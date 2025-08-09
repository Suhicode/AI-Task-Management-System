const axios = require('axios');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });

// Function to decode and inspect a JWT token
function decodeToken(token) {
  try {
    // First try to decode without verification (to see what's in the token)
    const decoded = jwt.decode(token, { complete: true });
    console.log('\nToken Header:', decoded.header);
    console.log('Token Payload:', decoded.payload);
    
    // Now verify the token
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    console.log('\nVerified Token:', verified);
    
    return verified;
  } catch (error) {
    console.error('Error decoding/verifying token:', error.message);
    return null;
  }
}

// Function to check if a string is a valid MongoDB ObjectId
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Main function
async function loginAndDebug() {
  const baseURL = 'http://127.0.0.1:5000/api/v1';
  console.log('=== Login and Token Debug Tool ===');
  
  try {
    // Step 1: Login to get a token
    console.log('\nAttempting to login...');
    const loginResponse = await axios({
      method: 'post',
      url: `${baseURL}/auth/login`,
      data: {
        email: 'admin@aitm.com',
        password: 'Admin@123'
      },
      timeout: 5000
    });
    
    if (!loginResponse.data.success || !loginResponse.data.data.token) {
      console.error('Login failed:', loginResponse.data);
      process.exit(1);
    }
    
    const token = loginResponse.data.data.token;
    console.log('✅ Login successful, token obtained');
    console.log('Token:', token);
    
    // Step 2: Decode and verify the token
    const decodedToken = decodeToken(token);
    
    if (!decodedToken) {
      console.error('Failed to decode/verify token');
      process.exit(1);
    }
    
    // Step 3: Check if the ID in the token is a valid MongoDB ObjectId
    const userId = decodedToken.id;
    console.log('\nUser ID from token:', userId);
    console.log('Is valid MongoDB ObjectId?', isValidObjectId(userId) ? 'Yes ✅' : 'No ❌');
    
    // Step 4: Connect to MongoDB to check if the user exists
    console.log('\nConnecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
    
    // Check User collection
    const User = mongoose.model('User', new mongoose.Schema({}), 'users');
    const userDoc = await User.findById(userId).select('_id email');
    console.log('\nUser collection lookup:', userDoc ? `Found user: ${userDoc.email}` : 'User not found ❌');
    
    // Check Admin collection
    const Admin = mongoose.model('Admin', new mongoose.Schema({}), 'admins');
    const adminDoc = await Admin.findById(userId).select('_id email');
    console.log('Admin collection lookup:', adminDoc ? `Found admin: ${adminDoc.email}` : 'Admin not found ❌');
    
    if (!userDoc && !adminDoc) {
      console.log('\n⚠️ User not found in either collection. This explains the 404 error.');
      console.log('Possible causes:');
      console.log('1. The user was deleted from the database');
      console.log('2. The token contains an invalid user ID');
      console.log('3. The collections are not named "users" and "admins"');
      
      // Step 5: Check the actual collection names in the database
      console.log('\nChecking actual collection names in the database...');
      const collections = await mongoose.connection.db.listCollections().toArray();
      console.log('Collections in database:', collections.map(c => c.name));
    }
    
    // Step 6: Test the /auth/me endpoint with the token
    console.log('\nTesting /auth/me endpoint with the token...');
    try {
      const meResponse = await axios({
        method: 'get',
        url: `${baseURL}/auth/me`,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        timeout: 5000
      });
      
      console.log('✅ /auth/me endpoint response:', meResponse.data);
    } catch (error) {
      console.error('❌ Error testing /auth/me endpoint:', error.message);
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Response data:', error.response.data);
      }
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Response data:', error.response.data);
    }
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('\nDisconnected from MongoDB');
    }
  }
}

// Run the debug function
loginAndDebug().catch(console.error);
