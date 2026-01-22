const express = require('express');
const router = express.Router();
const { submitApplication } = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', submitApplication);

module.exports = router;
