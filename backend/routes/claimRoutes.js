const express = require('express');
const {
  createClaim,
  getReceivedClaims,
  getSentClaims,
  approveClaim,
  rejectClaim,
  cancelClaim,
} = require('../controllers/claimController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', createClaim);
router.get('/received', getReceivedClaims);
router.get('/sent', getSentClaims);
router.patch('/:id/approve', approveClaim);
router.patch('/:id/reject', rejectClaim);
router.delete('/:id', cancelClaim);

module.exports = router;
