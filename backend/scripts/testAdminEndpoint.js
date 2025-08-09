const axios = require('axios');
require('dotenv').config();

async function testAdminEndpoint() {
  try {
    const API_URL = 'http://localhost:5001/api/admin/dashboard/stats';
    
    // You'll need to replace this with a valid admin token from your application
    const token = 'YOUR_ADMIN_TOKEN_HERE'; // Get this from your browser's localStorage or cookies
    
    console.log('Making request to:', API_URL);
    
    const response = await axios.get(API_URL, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));
    
    if (response.data?.data?.recentUsers) {
      console.log('\nRecent Users:');
      console.table(response.data.data.recentUsers);
    }
    
  } catch (error) {
    console.error('Error testing admin endpoint:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

testAdminEndpoint();
