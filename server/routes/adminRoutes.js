const router = require('express').Router();
const { getDashboard, getCustomers, getCustomerDetails, updateCustomer } = require('../controllers/adminController');
const { getBookings } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/dashboard', getDashboard);
router.get('/customers', getCustomers);
router.get('/customers/:id', getCustomerDetails);
router.put('/customers/:id', updateCustomer);
router.get('/bookings', getBookings);

module.exports = router;
