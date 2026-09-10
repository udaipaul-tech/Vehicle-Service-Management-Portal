const router = require('express').Router();
const { createVehicle, getVehicles, getVehicle, updateVehicle, deleteVehicle } = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('customer'), createVehicle);
router.get('/', authorize('customer', 'admin'), getVehicles);
router.get('/:id', getVehicle);
router.put('/:id', authorize('customer', 'admin'), updateVehicle);
router.delete('/:id', authorize('customer', 'admin'), deleteVehicle);

module.exports = router;
