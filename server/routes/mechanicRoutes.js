const router = require('express').Router();
const { getMechanics, createMechanic, updateMechanic, deleteMechanic, getMechanicDashboard } = require('../controllers/mechanicController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', authorize('mechanic'), getMechanicDashboard);
router.get('/', authorize('admin'), getMechanics);
router.post('/', authorize('admin'), createMechanic);
router.put('/:id', authorize('admin'), updateMechanic);
router.delete('/:id', authorize('admin'), deleteMechanic);

module.exports = router;
