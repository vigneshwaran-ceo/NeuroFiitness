const express = require('express');
const router = express.Router();
const { getPackages, selectPackage } = require('../controllers/packageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getPackages);
router.post('/select', protect, selectPackage);

module.exports = router;
