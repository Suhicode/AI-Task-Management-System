console.log('1. Starting minimal server...');
const express = require('express');
console.log('2. Express loaded');

const app = express();
const PORT = 5001;

app.get('/', (req, res) => {
  res.send('Minimal server is running');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Minimal server running on port ${PORT}`);
  console.log(`Try accessing: http://localhost:${PORT}`);
});
