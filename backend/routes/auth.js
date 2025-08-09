const express = require('express');
const { 
  register, 
  login, 
  getMe, 
  updateProfile, 
  uploadAvatar 
} = require('../controllers/auth');
const { protect } = require('../middleware/auth');
const { 
  upload,
  uploadAvatar: uploadAvatarMw, 
  handleUploadErrors,
  logUpload
} = require('../middleware/fileUpload');

const { uploadAvatar: uploadAvatarController } = require('../controllers/auth');

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.use(protect);

router.get('/me', getMe);
router.put('/me', updateProfile);
// Handle file upload for avatar
router.post('/avatar', 
  (req, res, next) => {
    console.log('=== Starting avatar upload request ===');
    console.log('Request headers:', req.headers);
    next();
  },
  // Handle file upload with error handling
  (req, res, next) => {
    uploadAvatarMw(req, res, (err) => {
      if (err) {
        console.error('File upload error:', err);
        return handleUploadErrors(err, req, res, next);
      }
      console.log('File upload middleware completed successfully');
      next();
    });
  },
  // Process the uploaded file
  uploadAvatarController,
  // Final error handler
  (err, req, res, next) => {
    console.error('Error in avatar upload process:', err);
    handleUploadErrors(err, req, res, next);
  }
);

module.exports = router;
