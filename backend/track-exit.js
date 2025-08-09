console.log('=== Exit Tracker ===');
console.log('This script will track and log any calls to process.exit()');

// Store the original process.exit
const originalExit = process.exit;

// Override process.exit
process.exit = function(code) {
  console.log('\n=== process.exit() called ===');
  console.log('Exit code:', code);
  
  // Log the stack trace to see where exit was called from
  const stack = new Error().stack;
  console.log('Exit stack trace:');
  console.log(stack);
  
  // Log the current state
  console.log('\nCurrent state at exit:');
  console.log('Active handles:', process._getActiveHandles().length);
  console.log('Active requests:', process._getActiveRequests().length);
  
  // Call the original exit
  return originalExit.call(process, code);
};

// Log when the process is about to exit
process.on('beforeExit', (code) => {
  console.log('\n=== beforeExit event ===');
  console.log('Code:', code);
  console.log('Active handles:', process._getActiveHandles().length);
  console.log('Active requests:', process._getActiveRequests().length);
});

// Log unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.log('\n=== Unhandled Rejection ===');
  console.log('Reason:', reason);
  console.log('Stack:', reason.stack);
});

// Log uncaught exceptions
process.on('uncaughtException', (error) => {
  console.log('\n=== Uncaught Exception ===');
  console.log('Error:', error);
  console.log('Stack:', error.stack);
});

console.log('Exit tracker initialized. Now requiring the main server...\n');

// Load the main server
require('./server');
