require('dotenv').config();

console.log('Environment Variables:');
console.log('----------------------');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '***SET***' : 'NOT SET');
console.log('MONGODB_URI:', process.env.MONGODB_URI || 'NOT SET');
