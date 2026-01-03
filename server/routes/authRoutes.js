const express = require('express');
const router = express.Router();
const { authUser, registerUser, updateProfile } = require('../controllers/authController');
const { googleAuth } = require('../controllers/googleAuthController');
const { forgotPassword, resetPassword } = require('../controllers/passwordController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', authUser);
router.post('/register', registerUser);
router.post('/google', googleAuth);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.put('/profile', protect, updateProfile);

module.exports = router;
