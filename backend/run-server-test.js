const { spawn } = require('child_process');
const path = require('path');

console.log('=== Starting Server Test ===');
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Arch:', process.arch);

// Start the server as a child process
const serverProcess = spawn('node', ['--no-deprecation', 'minimal-express-server.js'], {
  cwd: __dirname,
  stdio: 'pipe',
  env: {
    ...process.env,
    NODE_ENV: 'development',
    DEBUG: '*',
    // Clear any test-related environment variables
    JEST_WORKER_ID: undefined,
    NODE_OPTIONS: undefined
  }
});

// Log server output
serverProcess.stdout.on('data', (data) => {
  console.log(`[SERVER] ${data}`.trim());
});

serverProcess.stderr.on('data', (data) => {
  console.error(`[SERVER ERROR] ${data}`.trim());
});

// Handle process exit
serverProcess.on('exit', (code, signal) => {
  console.log(`\n=== Server process exited ===`);
  console.log(`Exit code: ${code}`);
  console.log(`Signal: ${signal}`);
  console.log('Test completed.');
  
  if (code === 0) {
    console.log('\n\x1b[31mWARNING: Server exited with code 0 despite having active connections.\x1b[0m');
    console.log('This suggests an explicit process.exit(0) call or a test runner terminating the process.');
  }
});

// Handle any errors
serverProcess.on('error', (err) => {
  console.error('Failed to start server process:', err);
});

// Handle parent process exit
process.on('exit', () => {
  if (serverProcess && !serverProcess.killed) {
    console.log('Terminating server process...');
    serverProcess.kill('SIGTERM');
  }
});

// Keep parent process alive
console.log('Press Ctrl+C to stop the test...');
process.stdin.resume();
