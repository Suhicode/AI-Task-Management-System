const util = require('util');
const exec = util.promisify(require('child_process').exec);

// Track active handles and requests
function logActiveHandles() {
  console.log('\n=== Active Handles ===');
  const handles = process._getActiveHandles();
  console.log(`Active handles (${handles.length}):`);
  
  handles.forEach((handle, i) => {
    const type = Object.prototype.toString.call(handle)
      .replace(/^\[object (.*)\]$/, '$1');
    
    let info = `  ${i + 1}. ${type}`;
    
    if (handle.constructor && handle.constructor.name) {
      info += ` (${handle.constructor.name})`;
    }
    
    if (handle.address && typeof handle.address === 'function') {
      try {
        const addr = handle.address();
        if (addr && typeof addr === 'object') {
          info += ` on ${addr.address}:${addr.port}`;
        }
      } catch (e) {
        // Ignore errors in address() call
      }
    }
    
    console.log(info);
  });
}

// Track active requests
function logActiveRequests() {
  console.log('\n=== Active Requests ===');
  const requests = process._getActiveRequests();
  console.log(`Active requests (${requests.length}):`);
  
  requests.forEach((req, i) => {
    console.log(`  ${i + 1}. ${req.constructor.name} - ${req.method || 'unknown'}`);
  });
}

// Monitor event loop
function monitorEventLoop() {
  let last = process.hrtime.bigint();
  
  setInterval(() => {
    const now = process.hrtime.bigint();
    const diff = Number(now - last) / 1e6; // Convert to milliseconds
    
    if (diff > 200) {
      console.log(`\n=== Event Loop Blocked for ${diff.toFixed(2)}ms ===`);
      logActiveHandles();
      logActiveRequests();
    }
    
    last = now;
  }, 100);
}

// Start monitoring
console.log('Starting diagnostics...');
monitorEventLoop();

// Log initial state
logActiveHandles();
logActiveRequests();

// Keep process alive
console.log('\n=== Starting keep-alive ===');
setInterval(() => {
  console.log('Process still alive...');
}, 1000);

// Run the main server
require('./server');
