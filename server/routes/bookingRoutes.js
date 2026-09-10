const router = require('express').Router();
const { createBooking, getBookings, getBooking, updateBooking, deleteBooking, getMeta } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/meta', getMeta);
router.post('/', authorize('customer'), createBooking);
router.get('/', getBookings);
router.get('/:id', getBooking);
router.put('/:id', updateBooking);
router.delete('/:id', authorize('admin'), deleteBooking);

module.exports = router;
