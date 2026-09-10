const router = require('express').Router();
const { createPayment, verifyPayment, getPayments } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/create', authorize('customer', 'admin'), createPayment);
router.post('/verify', authorize('customer', 'admin'), verifyPayment);
router.get('/', authorize('customer', 'admin'), getPayments);

module.exports = router;
