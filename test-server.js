const http = require('http');

// Function to test if the server is accessible
function testServerConnection() {
  console.log('Testing server connection to http://127.0.0.1:3001/api/v1...');
  
  const options = {
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/v1',
    method: 'GET',
    timeout: 3000
  };

  const req = http.request(options, (res) => {
    console.log(`Server response status code: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('Response data:', data);
      console.log('Server is accessible!');
      
      // Now test the login API
      testLoginAPI();
    });
  });

  req.on('error', (error) => {
    console.error('Server connection error:', error.message);
    console.log('\nTroubleshooting tips:');
    console.log('1. Make sure the backend server is running on port 3001');
    console.log('2. Check if there are any firewall or network issues blocking the connection');
    console.log('3. Try using a different port if 3001 is blocked or in use');
  });

  req.on('timeout', () => {
    console.error('Request timed out');
    req.destroy();
  });

  req.end();
}

// Function to test the login API
function testLoginAPI() {
  console.log('\nTesting login API...');
  
  const data = JSON.stringify({
    email: 'admin@aitm.com',
    password: 'Admin@123'
  });
  
  const options = {
    hostname: '127.0.0.1',
    port: 3001,
    path: '/api/v1/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    },
    timeout: 3000
  };

  const req = http.request(options, (res) => {
    console.log(`Login API response status code: ${res.statusCode}`);
    
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      try {
        const parsedData = JSON.parse(responseData);
        console.log('Login response:', JSON.stringify(parsedData, null, 2));
        
        if (parsedData.success && parsedData.data && parsedData.data.token) {
          console.log('Login successful! Authentication is working correctly.');
        } else {
          console.log('Login failed. Authentication issue detected.');
        }
      } catch (e) {
        console.error('Error parsing response:', e.message);
        console.log('Raw response:', responseData);
      }
    });
  });

  req.on('error', (error) => {
    console.error('Login API error:', error.message);
  });

  req.on('timeout', () => {
    console.error('Login request timed out');
    req.destroy();
  });

  req.write(data);
  req.end();
}

// Start testing
testServerConnection();
