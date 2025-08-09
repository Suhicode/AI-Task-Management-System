const multer = require('multer');
const path = require('node:path');
const fs = require('node:fs');
const mime = require('mime-types');

// Ensure the upload directory exists
const ensureUploadsDir = () => {
  const uploadDir = path.join(__dirname, '..', 'public', 'uploads', 'avatars');
  if (!fs.existsSync(uploadDir)) {
    console.log(`Creating upload directory: ${uploadDir}`);
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  return uploadDir;
};

const uploadDir = ensureUploadsDir();
console.log('Upload directory:', uploadDir);

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    try {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const ext = mime.extension(file.mimetype) || 'jpg';
      const filename = `avatar-${uniqueSuffix}.${ext}`;
      console.log('Generated filename:', filename);
      cb(null, filename);
    } catch (error) {
      console.error('Error generating filename:', error);
      cb(error);
    }
  },
});

// File filter to accept only images
const fileFilter = (req, file, cb) => {
  console.log('File upload attempt:', file);
  
  if (file.mimetype.startsWith('image/')) {
    console.log('File accepted:', file.originalname);
    cb(null, true);
  } else {
    console.log('File rejected - not an image:', file.originalname);
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Configure multer upload
// Configure multer with enhanced error handling
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1, // Limit to 1 file
    fields: 5, // Limit number of non-file fields
  },
  preservePath: true, // Keep the full path of files
}).single('avatar'); // Explicitly handle single file upload with field name 'avatar'

// Middleware to handle file upload with better error handling
const uploadAvatar = (req, res, next) => {
  console.log('=== Starting file upload middleware ===');
  
  // Log request details
  console.log('Request headers:', req.headers);
  console.log('Content-Type:', req.headers['content-type']);
  
  // Handle the file upload
  upload(req, res, (err) => {
    if (err) {
      console.error('File upload error:', err);
      
      // Handle specific multer errors
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          error: 'File too large. Maximum size is 5MB.'
        });
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
          success: false,
          error: 'Too many files. Only one file is allowed.'
        });
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({
          success: false,
          error: 'Unexpected field in the request. Field name must be "avatar".'
        });
      }
      
      // For other errors
      return res.status(400).json({
        success: false,
        error: err.message || 'Error uploading file.'
      });
    }
    
    // Check if file was uploaded
    if (!req.file) {
      console.log('No file was uploaded');
      return res.status(400).json({
        success: false,
        error: 'No file was uploaded.'
      });
    }
    
    console.log('File uploaded successfully:', req.file);
    next();
  });
};

// Middleware to log upload process
const logUpload = (req, res, next) => {
  console.log('=== Starting file upload process ===');
  console.log('Request method:', req.method);
  console.log('Request URL:', req.originalUrl);
  console.log('Content-Type:', req.headers['content-type']);
  next();
};

// Middleware to handle upload errors
const handleUploadErrors = (err, req, res, next) => {
  console.error('Upload error handler:', err);
  
  if (err instanceof multer.MulterError) {
    console.error('Multer error:', err.code);
    // A Multer error occurred when uploading
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large. Maximum size is 5MB.',
      });
    }
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  } 
  
  // An unknown error occurred
  if (err) {
    return res.status(500).json({
      success: false,
      error: 'Error uploading file',
    });
  }
  // Everything went fine
  next();
};

module.exports = {
  upload,
  uploadAvatar,
  handleUploadErrors,
  logUpload
};
