const express = require('express');
const router = express.Router();
const { authUser, registerUser } = require('../controllers/authController');
const { googleAuth } = require('../controllers/googleAuthController');
const { forgotPassword, resetPassword } = require('../controllers/passwordController');

router.post('/login', authUser);
router.post('/register', registerUser);
router.post('/google', googleAuth);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;
