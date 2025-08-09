const axios = require('axios');

async function testLoginAPI() {
  try {
    console.log('Testing login API with admin credentials...');
    
    const response = await axios({
      method: 'post',
      url: 'http://127.0.0.1:3001/api/v1/auth/login',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      data: {
        email: 'admin@aitm.com',
        password: 'Admin@123'
      }
    });
    
    console.log('Login response status:', response.status);
    console.log('Login response data:', JSON.stringify(response.data, null, 2));
    
    if (response.data.success && response.data.data.token) {
      console.log('Login successful! Token received.');
      console.log('User data:', JSON.stringify(response.data.data.user, null, 2));
      return true;
    } else {
      console.log('Login failed. No token received.');
      return false;
    }
  } catch (error) {
    console.error('Login error:', error.message);
    if (error.response) {
      console.error('Error response status:', error.response.status);
      console.error('Error response data:', error.response.data);
    }
    return false;
  }
}

testLoginAPI();
