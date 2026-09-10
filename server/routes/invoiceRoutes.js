const router = require('express').Router();
const { createInvoice, getInvoices, getInvoice, getInvoicePdf } = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('admin'), createInvoice);
router.get('/', authorize('customer', 'admin'), getInvoices);
router.get('/:id', getInvoice);
router.get('/:id/pdf', getInvoicePdf);

module.exports = router;
