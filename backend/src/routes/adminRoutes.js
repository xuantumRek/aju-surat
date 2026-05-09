const express = require('express');
const router = express.Router();

const {
  listRequests,
  getRequestDetail,
  verifyRequest,
  rejectRequest,
  approveRequest,
  getStats,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// Semua endpoint butuh auth
router.use(authenticate);

// Dashboard stats - staff & approver
router.get('/stats', authorize('staff', 'approver'), getStats);

// List & detail - staff & approver
router.get('/requests', authorize('staff', 'approver'), listRequests);
router.get('/requests/:id', authorize('staff', 'approver'), getRequestDetail);

// Verify - hanya staff
router.post('/requests/:id/verify', authorize('staff'), verifyRequest);

// Reject - staff & approver
router.post('/requests/:id/reject', authorize('staff', 'approver'), rejectRequest);

// Approve - hanya approver
router.post('/requests/:id/approve', authorize('approver'), approveRequest);

module.exports = router;