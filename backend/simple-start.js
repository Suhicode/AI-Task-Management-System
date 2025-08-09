// Simple server with minimal dependencies
console.log('=== Starting Simple Server ===');
console.log('Node.js version:', process.version);

// Load environment variables
console.log('1. Loading environment variables...');
require('dotenv').config();
console.log('   - NODE_ENV:', process.env.NODE_ENV);
console.log('   - PORT:', process.env.PORT);

// Basic HTTP server
const http = require('http');
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello, World!\n');});

// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\nServer running at http://localhost:${PORT}/`);
  console.log('Press Ctrl+C to stop the server');
});

// Keep the process alive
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
