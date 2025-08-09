const helmet = require('helmet');

// Configure Content Security Policy (CSP)
const cspConfig = {
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: [
      "'self'",
      "'unsafe-inline'",
      "'unsafe-eval'"
    ],
    styleSrc: [
      "'self'",
      "'unsafe-inline'"
    ],
    imgSrc: [
      "'self'",
      "data:",
      "https: data:"
    ],
    fontSrc: ["'self'"],
    connectSrc: ["'self'"],
    frameAncestors: ["'none'"],
    formAction: ["'self'"],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
    upgradeInsecureRequests: []
  },
  reportOnly: process.env.NODE_ENV === 'development'
};

// Security middleware configuration
const securityMiddleware = [
  // Set security headers
  helmet(),
  
  // Set Content Security Policy
  helmet.contentSecurityPolicy(cspConfig),
  
  // Prevent clickjacking
  helmet.frameguard({ action: 'deny' }),
  
  // Enable HSTS in production
  (req, res, next) => {
    if (req.secure || process.env.NODE_ENV === 'development') {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains; preload'
      );
    }
    next();
  },
  
  // Prevent MIME type sniffing
  (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  }
];

module.exports = securityMiddleware;
