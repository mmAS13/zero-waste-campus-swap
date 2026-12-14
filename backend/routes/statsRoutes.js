const express = require('express');
const { getImpactStats, getMyStats } = require('../controllers/statsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/impact', getImpactStats);
router.get('/me', protect, getMyStats);

module.exports = router;
