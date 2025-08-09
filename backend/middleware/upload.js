const multer = require('multer');
const path = require('node:path');
const ErrorResponse = require('../utils/errorResponse');

// Set up storage engine
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, `task-${Date.now()}${path.extname(file.originalname)}`);
  }
});

// Check file type
const checkFileType = (file, cb) => {
  // Allowed extensions
  const filetypes = /csv|xlsx?/;
  // Check extension
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime type
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  }
  
  cb(new ErrorResponse('Please upload a CSV or Excel file', 400));
};

// Initialize upload
const upload = multer({
  storage,
  limits: { fileSize: 10000000 }, // 10MB max file size
  fileFilter: (req, file, cb) => {
    checkFileType(file, cb);
  }
}).single('file');

// Middleware to handle file upload
const uploadFile = (req, res, next) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return next(new ErrorResponse(err.message, 400));
    }
    
    if (err) {
      return next(err);
    }
    
    if (!req.file) {
      return next(new ErrorResponse('Please upload a file', 400));
    }
    
    next();
  });
};

module.exports = uploadFile;
