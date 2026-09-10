const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const { asyncHandler, ApiError } = require('../middleware/error');
const { notify } = require('../services/notificationService');
const User = require('../models/User');

// POST /api/payments/create — customer initiates payment for an invoice (mock gateway)
exports.createPayment = asyncHandler(async (req, res) => {
  const { invoiceId, method = 'Mock' } = req.body;
  if (!invoiceId) throw new ApiError('invoiceId is required.', 400);
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice) throw new ApiError('Invoice not found.', 404);
  if (req.user.role === 'customer' && String(invoice.customer) !== String(req.user._id)) {
    throw new ApiError('You are not authorized to pay this invoice.', 403);
  }
  if (invoice.paymentStatus === 'Paid') throw new ApiError('This invoice has already been paid.', 400);
  if (!['Cash', 'Card', 'UPI', 'Net Banking', 'Mock'].includes(method)) throw new ApiError('Invalid payment method.', 400);

  const payment = await Payment.create({
    invoice: invoice._id,
    booking: invoice.booking,
    customer: invoice.customer,
    amount: invoice.totalAmount,
    method,
    status: 'Pending',
    gateway: 'mock', // swap with razorpay/stripe order creation in production
  });
  res.status(201).json({
    success: true,
    message: 'Payment initiated. Complete it via /api/payments/verify.',
    data: { payment: { _id: payment._id, transactionId: payment.transactionId, amount: payment.amount, method: payment.method, status: payment.status } },
  });
});

// POST /api/payments/verify — mock gateway verification (signature check in production)
exports.verifyPayment = asyncHandler(async (req, res) => {
  const { paymentId, success = true } = req.body;
  if (!paymentId) throw new ApiError('paymentId is required.', 400);
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new ApiError('Payment not found.', 404);
  if (req.user.role === 'customer' && String(payment.customer) !== String(req.user._id)) {
    throw new ApiError('You are not authorized to verify this payment.', 403);
  }
  if (payment.status !== 'Pending') throw new ApiError(`Payment already ${payment.status.toLowerCase()}.`, 400);

  const invoice = await Invoice.findById(payment.invoice);
  if (success) {
    payment.status = 'Success';
    payment.paidAt = new Date();
    await payment.save();
    invoice.paymentStatus = 'Paid';
    invoice.paymentMethod = payment.method;
    invoice.paymentDate = payment.paidAt;
    await invoice.save();
    await notify(payment.customer, {
      title: 'Payment Confirmed',
      message: `Payment of ₹${payment.amount.toFixed(2)} for invoice ${invoice.invoiceNumber} was successful (Txn: ${payment.transactionId}).`,
      type: 'payment',
      link: `/customer/invoices/${invoice._id}`,
    });
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    await Promise.all(
      admins.map((a) =>
        notify(a._id, {
          title: 'Payment Received',
          message: `₹${payment.amount.toFixed(2)} received for invoice ${invoice.invoiceNumber}.`,
          type: 'payment',
          link: `/admin/invoices`,
        })
      )
    );
  } else {
    payment.status = 'Failed';
    await payment.save();
    invoice.paymentStatus = 'Failed';
    await invoice.save();
  }
  res.json({
    success: true,
    message: success ? 'Payment successful.' : 'Payment failed.',
    data: { payment, invoice: { _id: invoice._id, paymentStatus: invoice.paymentStatus } },
  });
});

// GET /api/payments — role-aware list
exports.getPayments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = {};
  if (req.user.role === 'customer') query.customer = req.user._id;
  if (status) query.status = status;
  const pageN = Math.max(1, parseInt(page));
  const limitN = Math.min(50, Math.max(1, parseInt(limit)));
  const total = await Payment.countDocuments(query);
  const payments = await Payment.find(query)
    .populate('invoice', 'invoiceNumber totalAmount')
    .populate('customer', 'name email')
    .sort('-createdAt')
    .skip((pageN - 1) * limitN)
    .limit(limitN);
  res.json({
    success: true,
    message: 'Payments fetched.',
    data: { payments, pagination: { total, page: pageN, pages: Math.ceil(total / limitN), limit: limitN } },
  });
});
