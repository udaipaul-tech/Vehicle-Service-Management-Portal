const router = require('express').Router();
const { getDashboard } = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('customer'));
router.get('/dashboard', getDashboard);

module.exports = router;
