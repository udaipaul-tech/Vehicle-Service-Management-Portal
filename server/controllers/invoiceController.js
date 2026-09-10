const PDFDocument = require('pdfkit');
const Invoice = require('../models/Invoice');
const ServiceBooking = require('../models/ServiceBooking');
const { asyncHandler, ApiError } = require('../middleware/error');

const canViewInvoice = (invoice, user) => {
  if (user.role === 'admin') return true;
  if (user.role === 'customer') return String(invoice.customer._id || invoice.customer) === String(user._id);
  return false;
};

// POST /api/invoices — admin: manually generate for a completed booking
exports.createInvoice = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;
  if (!bookingId) throw new ApiError('bookingId is required.', 400);
  const booking = await ServiceBooking.findById(bookingId);
  if (!booking) throw new ApiError('Booking not found.', 404);
  if (booking.status !== 'Completed') throw new ApiError('Invoices can only be generated for completed services.', 400);
  const existing = await Invoice.findOne({ booking: booking._id });
  if (existing) throw new ApiError(`Invoice ${existing.invoiceNumber} already exists for this booking.`, 400);
  const totals = booking.computeTotals();
  const invoice = await Invoice.create({
    booking: booking._id,
    customer: booking.customer,
    vehicle: booking.vehicle,
    partsUsed: booking.partsUsed,
    partsTotal: totals.partsTotal,
    labourCharges: totals.labourCharges,
    serviceCharges: totals.serviceCharges,
    subtotal: totals.subtotal,
    taxRate: booking.taxRate,
    tax: totals.tax,
    totalAmount: totals.total,
  });
  res.status(201).json({ success: true, message: `Invoice ${invoice.invoiceNumber} generated.`, data: { invoice } });
});

// GET /api/invoices — role-aware list
exports.getInvoices = asyncHandler(async (req, res) => {
  const { search, paymentStatus, page = 1, limit = 10 } = req.query;
  const query = {};
  if (req.user.role === 'customer') query.customer = req.user._id;
  if (paymentStatus) query.paymentStatus = paymentStatus;
  if (search) query.invoiceNumber = { $regex: search, $options: 'i' };

  const pageN = Math.max(1, parseInt(page));
  const limitN = Math.min(50, Math.max(1, parseInt(limit)));
  const total = await Invoice.countDocuments(query);
  const invoices = await Invoice.find(query)
    .populate('booking', 'bookingId serviceType status')
    .populate('customer', 'name email')
    .populate('vehicle', 'vehicleNumber brand model')
    .sort('-createdAt')
    .skip((pageN - 1) * limitN)
    .limit(limitN);
  res.json({
    success: true,
    message: 'Invoices fetched.',
    data: { invoices, pagination: { total, page: pageN, pages: Math.ceil(total / limitN), limit: limitN } },
  });
});

// GET /api/invoices/:id
exports.getInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('booking', 'bookingId serviceType status preferredDate completedAt description')
    .populate('customer', 'name email phone address')
    .populate('vehicle', 'vehicleNumber brand model variant year fuelType');
  if (!invoice) throw new ApiError('Invoice not found.', 404);
  if (!canViewInvoice(invoice, req.user)) throw new ApiError('You are not authorized to view this invoice.', 403);
  res.json({ success: true, message: 'Invoice fetched.', data: { invoice } });
});

// GET /api/invoices/:id/pdf — download as PDF
exports.getInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('booking', 'bookingId serviceType completedAt')
    .populate('customer', 'name email phone address')
    .populate('vehicle', 'vehicleNumber brand model year fuelType');
  if (!invoice) throw new ApiError('Invoice not found.', 404);
  if (!canViewInvoice(invoice, req.user)) throw new ApiError('You are not authorized to download this invoice.', 403);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(res);

  const money = (n) => `Rs. ${Number(n || 0).toFixed(2)}`;

  // Header
  doc.rect(0, 0, doc.page.width, 110).fill('#0f172a');
  doc.fill('#ffffff').fontSize(22).font('Helvetica-Bold').text('Vehicle Service Management Portal', 50, 32);
  doc.fontSize(10).font('Helvetica').text('VSMP — Professional Vehicle Care', 50, 60);
  doc.fontSize(16).font('Helvetica-Bold').text(`INVOICE ${invoice.invoiceNumber}`, 50, 80);
  doc.fill('#000000');

  let y = 135;
  doc.fontSize(11).font('Helvetica-Bold').text('Billed To', 50, y);
  doc.font('Helvetica').fontSize(10);
  doc.text(invoice.customer?.name || '-', 50, y + 16);
  doc.text(invoice.customer?.email || '', 50, y + 30);
  doc.text(invoice.customer?.phone || '', 50, y + 44);

  doc.fontSize(11).font('Helvetica-Bold').text('Details', 320, y);
  doc.font('Helvetica').fontSize(10);
  doc.text(`Booking ID: ${invoice.booking?.bookingId || '-'}`, 320, y + 16);
  doc.text(`Service: ${invoice.booking?.serviceType || '-'}`, 320, y + 30);
  doc.text(`Vehicle: ${invoice.vehicle?.brand || ''} ${invoice.vehicle?.model || ''} (${invoice.vehicle?.vehicleNumber || '-'})`, 320, y + 44);
  doc.text(`Invoice Date: ${new Date(invoice.createdAt).toLocaleDateString('en-IN')}`, 320, y + 58);
  doc.text(`Payment Status: ${invoice.paymentStatus}`, 320, y + 72);
  if (invoice.paymentDate) doc.text(`Paid on: ${new Date(invoice.paymentDate).toLocaleDateString('en-IN')} (${invoice.paymentMethod})`, 320, y + 86);

  // Table
  y = 260;
  doc.rect(50, y, 495, 22).fill('#e2e8f0');
  doc.fill('#0f172a').font('Helvetica-Bold').fontSize(10);
  doc.text('Item', 58, y + 6);
  doc.text('Qty', 330, y + 6, { width: 50, align: 'right' });
  doc.text('Unit Price', 390, y + 6, { width: 70, align: 'right' });
  doc.text('Total', 470, y + 6, { width: 70, align: 'right' });
  y += 28;
  doc.font('Helvetica').fill('#000000');
  (invoice.partsUsed || []).forEach((p) => {
    doc.text(p.name, 58, y, { width: 260 });
    doc.text(String(p.quantity), 330, y, { width: 50, align: 'right' });
    doc.text(money(p.unitPrice), 390, y, { width: 70, align: 'right' });
    doc.text(money(p.totalPrice), 470, y, { width: 70, align: 'right' });
    y += 18;
  });
  if (!invoice.partsUsed || invoice.partsUsed.length === 0) {
    doc.fill('#64748b').text('No parts used', 58, y);
    doc.fill('#000000');
    y += 18;
  }
  y += 10;
  doc.moveTo(50, y).lineTo(545, y).stroke('#cbd5e1');
  y += 12;

  const row = (label, value, bold = false) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(bold ? 12 : 10);
    doc.text(label, 330, y, { width: 130, align: 'right' });
    doc.text(value, 470, y, { width: 70, align: 'right' });
    y += bold ? 22 : 16;
  };
  row('Parts Total:', money(invoice.partsTotal));
  row('Labour Charges:', money(invoice.labourCharges));
  row('Service Charges:', money(invoice.serviceCharges));
  row(`Tax (${invoice.taxRate}%):`, money(invoice.tax));
  doc.moveTo(330, y).lineTo(545, y).stroke('#0f172a');
  y += 8;
  row('Grand Total:', money(invoice.totalAmount), true);

  doc.fontSize(9).fill('#64748b').text('Thank you for choosing Vehicle Service Management Portal (VSMP). This is a computer-generated invoice.', 50, 760, { align: 'center', width: 495 });
  doc.end();
});
