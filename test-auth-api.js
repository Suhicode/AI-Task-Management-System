const axios = require('axios');

// Test function to verify authentication API
async function testAuthAPI() {
  try {
    console.log('Testing authentication API...');
    
    // First, test if the server is accessible
    try {
      console.log('Checking if server is accessible...');
      const rootResponse = await axios.get('http://127.0.0.1:3002');
      console.log('Server response:', rootResponse.data);
    } catch (error) {
      console.error('Error accessing server:', error.message);
      console.log('Make sure the auth-test-server.js is running on port 3002');
      return false;
    }
    
    // Test login API
    console.log('\nTesting login API with admin credentials...');
    const loginData = {
      email: 'admin@aitm.com',
      password: 'Admin@123'
    };
    
    const loginResponse = await axios.post('http://127.0.0.1:3002/login', loginData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Login API response status:', loginResponse.status);
    console.log('Login API response data:', JSON.stringify(loginResponse.data, null, 2));
    
    if (loginResponse.data.success && loginResponse.data.data.token) {
      console.log('\nAuthentication test PASSED ✅');
      console.log('JWT token received successfully');
      return true;
    } else {
      console.log('\nAuthentication test FAILED ❌');
      return false;
    }
    
  } catch (error) {
    console.error('Authentication API test error:', error.message);
    if (error.response) {
      console.log('Error response status:', error.response.status);
      console.log('Error response data:', error.response.data);
    }
    return false;
  }
}

// Run the test
testAuthAPI()
  .then(result => {
    console.log('\nTest completed with result:', result);
    process.exit(result ? 0 : 1);
  })
  .catch(err => {
    console.error('\nTest failed with error:', err);
    process.exit(1);
  });
