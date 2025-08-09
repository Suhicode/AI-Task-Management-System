// Simple Express server test
console.log('=== Starting Simple Express Server ===');
console.log('Node.js version:', process.version);

// Load environment variables
require('dotenv').config();
console.log('Environment:', process.env.NODE_ENV || 'development');

// Create Express app
const express = require('express');
const app = express();

// Basic route
app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

// Start server
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server');
});

// Keep process alive
process.stdin.resume();

// Handle termination
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

console.log('Server initialization complete');
