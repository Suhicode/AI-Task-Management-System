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
async function debugToken() {
  // Get token from command line or use a default one
  const token = process.argv[2];
  
  if (!token) {
    console.error('Please provide a token as a command line argument');
    console.log('Usage: node debug-token.js YOUR_TOKEN_HERE');
    process.exit(1);
  }
  
  console.log('=== Token Debugging Tool ===');
  
  // Decode and verify the token
  const decodedToken = decodeToken(token);
  
  if (!decodedToken) {
    console.error('Failed to decode/verify token');
    process.exit(1);
  }
  
  // Check if the ID in the token is a valid MongoDB ObjectId
  const userId = decodedToken.id;
  console.log('\nUser ID from token:', userId);
  console.log('Is valid MongoDB ObjectId?', isValidObjectId(userId) ? 'Yes ✅' : 'No ❌');
  
  // Connect to MongoDB to check if the user exists
  try {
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
    }
  } catch (error) {
    console.error('MongoDB error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

// Run the debug function
debugToken().catch(console.error);
