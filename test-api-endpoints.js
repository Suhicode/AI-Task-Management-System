const axios = require('axios');

// Test function to verify API endpoints
async function testAPIEndpoints() {
  const baseURL = 'http://127.0.0.1:5000/api/v1';
  
  console.log('Testing API endpoints...');
  console.log(`Base URL: ${baseURL}`);
  
  // Test endpoints
  const endpoints = [
    { url: '/auth/health', method: 'get', name: 'Auth Health Check' },
    { url: '/', method: 'get', name: 'API Root' },
    { url: '/auth/me', method: 'get', name: 'Auth Me Endpoint (No Token)', requiresAuth: false },
    { url: '/auth/me', method: 'get', name: 'Auth Me Endpoint (With Token)', requiresAuth: true }
  ];
  
  // First, try to login to get a token
  let token = null;
  try {
    console.log('\nAttempting to login to get a token...');
    const loginResponse = await axios({
      method: 'post',
      url: `${baseURL}/auth/login`,
      data: {
        email: 'admin@aitm.com',
        password: 'Admin@123'
      },
      timeout: 5000
    });
    
    if (loginResponse.data.success && loginResponse.data.data.token) {
      token = loginResponse.data.data.token;
      console.log('✅ Login successful, token obtained');
    } else {
      console.log('❌ Login failed, no token obtained');
    }
  } catch (loginError) {
    console.error('❌ Login error:', loginError.message);
    if (loginError.response) {
      console.log(`Status: ${loginError.response.status}`);
      console.log(`Response data:`, loginError.response.data);
    }
  }
  
  for (const endpoint of endpoints) {
    try {
      // Skip token-required endpoints if we don't have a token
      if (endpoint.requiresAuth && !token) {
        console.log(`\nSkipping ${endpoint.name} because no token is available`);
        continue;
      }
      
      console.log(`\nTesting ${endpoint.name}: ${endpoint.method.toUpperCase()} ${baseURL}${endpoint.url}`);
      
      const config = {
        method: endpoint.method,
        url: `${baseURL}${endpoint.url}`,
        timeout: 5000
      };
      
      // Add authorization header if endpoint requires auth
      if (endpoint.requiresAuth && token) {
        config.headers = {
          'Authorization': `Bearer ${token}`
        };
        console.log('Using token for authentication');
      }
      
      const response = await axios(config);
      
      console.log(`✅ Status: ${response.status}`);
      console.log(`Response data:`, response.data);
    } catch (error) {
      console.error(`❌ Error testing ${endpoint.name}:`, error.message);
      
      if (error.response) {
        console.log(`Status: ${error.response.status}`);
        console.log(`Response data:`, error.response.data);
      } else if (error.request) {
        console.log('No response received');
      }
    }
  }
}

// Run the test
testAPIEndpoints()
  .then(() => console.log('\nAPI endpoint tests completed'))
  .catch(err => console.error('\nTest failed with error:', err));
