const ServiceBooking = require('../models/ServiceBooking');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');
const Invoice = require('../models/Invoice');
const { asyncHandler, ApiError } = require('../middleware/error');
const { notify } = require('../services/notificationService');

const STATUS_FLOW = ServiceBooking.STATUSES;

const canView = (booking, user) => {
  if (user.role === 'admin') return true;
  if (user.role === 'customer') return String(booking.customer._id || booking.customer) === String(user._id);
  if (user.role === 'mechanic') return booking.mechanic && String(booking.mechanic._id || booking.mechanic) === String(user._id);
  return false;
};

// POST /api/bookings (customer)
exports.createBooking = asyncHandler(async (req, res) => {
  const { vehicle: vehicleId, serviceType, preferredDate, preferredTime, pickupRequired, description, currentMileage, imageUrl } = req.body;
  if (!vehicleId || !serviceType || !preferredDate || !preferredTime) {
    throw new ApiError('Vehicle, service type, preferred date and time are required.', 400);
  }
  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) throw new ApiError('Vehicle not found.', 404);
  if (String(vehicle.owner) !== String(req.user._id)) throw new ApiError('You can only book services for your own vehicles.', 403);

  const date = new Date(preferredDate);
  if (isNaN(date.getTime())) throw new ApiError('Invalid preferred date.', 400);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date < today) throw new ApiError('Preferred date cannot be in the past.', 400);

  const booking = await ServiceBooking.create({
    customer: req.user._id,
    vehicle: vehicleId,
    serviceType,
    preferredDate: date,
    preferredTime,
    pickupRequired: !!pickupRequired,
    description,
    currentMileage,
    imageUrl,
    statusHistory: [{ status: 'Booked', note: 'Service booked by customer', updatedBy: req.user._id }],
  });

  await notify(req.user._id, {
    title: 'Booking Confirmed',
    message: `Your service booking ${booking.bookingId} (${serviceType}) has been received.`,
    type: 'booking',
    link: `/customer/bookings/${booking._id}`,
  });
  // Notify all admins
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  await Promise.all(
    admins.map((a) =>
      notify(a._id, {
        title: 'New Service Booking',
        message: `${req.user.name} booked ${serviceType} — ${booking.bookingId}.`,
        type: 'booking',
        link: `/admin/bookings/${booking._id}`,
      })
    )
  );

  const populated = await booking.populate([
    { path: 'vehicle' },
    { path: 'customer', select: 'name email phone' },
  ]);
  res.status(201).json({ success: true, message: `Booking ${booking.bookingId} created successfully.`, data: { booking: populated } });
});

// GET /api/bookings (role-aware list with search/filter/pagination)
exports.getBookings = asyncHandler(async (req, res) => {
  const { search, status, serviceType, mechanic, paymentStatus, dateFrom, dateTo, page = 1, limit = 10 } = req.query;
  const query = {};
  if (req.user.role === 'customer') query.customer = req.user._id;
  if (req.user.role === 'mechanic') query.mechanic = req.user._id;
  if (status) query.status = status;
  if (serviceType) query.serviceType = serviceType;
  if (mechanic && req.user.role === 'admin') query.mechanic = mechanic;
  if (dateFrom || dateTo) {
    query.preferredDate = {};
    if (dateFrom) query.preferredDate.$gte = new Date(dateFrom);
    if (dateTo) {
      const t = new Date(dateTo);
      t.setHours(23, 59, 59, 999);
      query.preferredDate.$lte = t;
    }
  }
  if (search) {
    const vehicles = await Vehicle.find({ vehicleNumber: { $regex: search, $options: 'i' } }).select('_id');
    query.$or = [
      { bookingId: { $regex: search, $options: 'i' } },
      { vehicle: { $in: vehicles.map((v) => v._id) } },
    ];
  }

  const pageN = Math.max(1, parseInt(page));
  const limitN = Math.min(50, Math.max(1, parseInt(limit)));
  const total = await ServiceBooking.countDocuments(query);
  let bookings = await ServiceBooking.find(query)
    .populate('vehicle', 'vehicleNumber brand model vehicleType')
    .populate('customer', 'name email phone')
    .populate('mechanic', 'name specialization')
    .sort('-createdAt')
    .skip((pageN - 1) * limitN)
    .limit(limitN);

  res.json({
    success: true,
    message: 'Bookings fetched.',
    data: { bookings, pagination: { total, page: pageN, pages: Math.ceil(total / limitN), limit: limitN } },
  });
});

// GET /api/bookings/meta — service types + statuses for dropdowns
exports.getMeta = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Metadata fetched.',
    data: { serviceTypes: ServiceBooking.SERVICE_TYPES, statuses: ServiceBooking.STATUSES },
  });
});

// GET /api/bookings/:id
exports.getBooking = asyncHandler(async (req, res) => {
  const booking = await ServiceBooking.findById(req.params.id)
    .populate('vehicle')
    .populate('customer', 'name email phone address')
    .populate('mechanic', 'name email phone specialization')
    .populate('statusHistory.updatedBy', 'name role')
    .populate('serviceNotes.addedBy', 'name role');
  if (!booking) throw new ApiError('Booking not found.', 404);
  if (!canView(booking, req.user)) throw new ApiError('You are not authorized to view this booking.', 403);
  const totals = booking.computeTotals();
  const invoice = await Invoice.findOne({ booking: booking._id }).select('_id invoiceNumber paymentStatus totalAmount');
  res.json({ success: true, message: 'Booking fetched.', data: { booking, totals, invoice } });
});

// Helper: generate invoice on completion
const generateInvoice = async (booking) => {
  const existing = await Invoice.findOne({ booking: booking._id });
  if (existing) return existing;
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
  return invoice;
};

// PUT /api/bookings/:id — role-aware update
exports.updateBooking = asyncHandler(async (req, res) => {
  const booking = await ServiceBooking.findById(req.params.id).populate('vehicle', 'vehicleNumber brand model');
  if (!booking) throw new ApiError('Booking not found.', 404);
  if (!canView(booking, req.user)) throw new ApiError('You are not authorized to update this booking.', 403);
  if (['Completed', 'Cancelled'].includes(booking.status) && req.user.role !== 'admin') {
    throw new ApiError(`This booking is already ${booking.status.toLowerCase()} and cannot be modified.`, 400);
  }

  const { status, statusNote, mechanic, serviceNote, partsUsed, labourCharges, serviceCharges, estimatedCost, estimatedCompletionDate, cancelledReason, preferredDate, preferredTime, description } = req.body;
  const role = req.user.role;
  let message = 'Booking updated successfully.';

  // Customer: may edit schedule/description while Booked, or cancel while Booked/Confirmed
  if (role === 'customer') {
    if (status === 'Cancelled') {
      if (!['Booked', 'Confirmed'].includes(booking.status)) {
        throw new ApiError('You can only cancel a booking before the vehicle is received.', 400);
      }
      booking.status = 'Cancelled';
      booking.cancelledReason = cancelledReason || 'Cancelled by customer';
      booking.statusHistory.push({ status: 'Cancelled', note: booking.cancelledReason, updatedBy: req.user._id });
      message = 'Booking cancelled.';
    } else if (booking.status === 'Booked') {
      if (preferredDate) {
        const d = new Date(preferredDate);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        if (isNaN(d.getTime()) || d < today) throw new ApiError('Invalid or past preferred date.', 400);
        booking.preferredDate = d;
      }
      if (preferredTime) booking.preferredTime = preferredTime;
      if (description !== undefined) booking.description = description;
    } else {
      throw new ApiError('You cannot modify this booking at its current stage.', 400);
    }
  }

  // Admin: assign mechanic, change status, cancel
  if (role === 'admin') {
    if (mechanic !== undefined) {
      if (mechanic) {
        const mech = await User.findOne({ _id: mechanic, role: 'mechanic', isActive: true });
        if (!mech) throw new ApiError('Selected mechanic not found or inactive.', 400);
        const isNew = String(booking.mechanic) !== String(mech._id);
        booking.mechanic = mech._id;
        if (booking.status === 'Booked') {
          booking.status = 'Confirmed';
          booking.statusHistory.push({ status: 'Confirmed', note: `Mechanic ${mech.name} assigned`, updatedBy: req.user._id });
        }
        if (isNew) {
          await notify(mech._id, {
            title: 'New Job Assigned',
            message: `You have been assigned booking ${booking.bookingId} (${booking.serviceType}).`,
            type: 'assignment',
            link: `/mechanic/jobs/${booking._id}`,
          });
          await notify(booking.customer, {
            title: 'Mechanic Assigned',
            message: `${mech.name} has been assigned to your booking ${booking.bookingId}.`,
            type: 'assignment',
            link: `/customer/bookings/${booking._id}`,
          });
        }
        message = 'Mechanic assigned successfully.';
      } else {
        booking.mechanic = null;
      }
    }
    if (status && status !== booking.status) {
      if (!STATUS_FLOW.includes(status)) throw new ApiError('Invalid status.', 400);
      booking.status = status;
      booking.statusHistory.push({ status, note: statusNote || `Status updated by admin`, updatedBy: req.user._id });
      if (status === 'Cancelled') booking.cancelledReason = cancelledReason || statusNote || 'Cancelled by admin';
      if (status === 'Completed') booking.completedAt = new Date();
      await notify(booking.customer, {
        title: 'Service Status Updated',
        message: `Booking ${booking.bookingId} is now: ${status}.`,
        type: 'status',
        link: `/customer/bookings/${booking._id}`,
      });
    }
    if (estimatedCost !== undefined) booking.estimatedCost = estimatedCost;
    if (estimatedCompletionDate !== undefined) booking.estimatedCompletionDate = estimatedCompletionDate;
  }

  // Mechanic: progress updates on own jobs
  if (role === 'mechanic') {
    if (status && status !== booking.status) {
      const allowed = ['Vehicle Received', 'Inspection', 'In Progress', 'Waiting for Parts', 'Quality Check', 'Ready for Delivery', 'Completed'];
      if (!allowed.includes(status)) throw new ApiError('Mechanics cannot set this status.', 400);
      booking.status = status;
      booking.statusHistory.push({ status, note: statusNote || 'Progress updated by mechanic', updatedBy: req.user._id });
      if (status === 'Completed') booking.completedAt = new Date();
      await notify(booking.customer, {
        title: status === 'Ready for Delivery' ? 'Vehicle Ready for Delivery' : 'Service Status Updated',
        message: `Booking ${booking.bookingId} is now: ${status}.`,
        type: 'status',
        link: `/customer/bookings/${booking._id}`,
      });
      message = `Status updated to ${status}.`;
    }
    if (partsUsed !== undefined) {
      if (!Array.isArray(partsUsed)) throw new ApiError('partsUsed must be an array.', 400);
      for (const p of partsUsed) {
        if (!p.name || !(p.quantity > 0) || p.unitPrice === undefined || p.unitPrice < 0) {
          throw new ApiError('Each part needs a name, quantity (>0) and unit price (>=0).', 400);
        }
      }
      booking.partsUsed = partsUsed;
    }
    if (labourCharges !== undefined) {
      if (labourCharges < 0) throw new ApiError('Labour charges cannot be negative.', 400);
      booking.labourCharges = labourCharges;
    }
    if (serviceCharges !== undefined) {
      if (serviceCharges < 0) throw new ApiError('Service charges cannot be negative.', 400);
      booking.serviceCharges = serviceCharges;
    }
    if (estimatedCost !== undefined) booking.estimatedCost = estimatedCost;
    if (estimatedCompletionDate !== undefined) booking.estimatedCompletionDate = estimatedCompletionDate;
  }

  if (serviceNote) {
    booking.serviceNotes.push({ note: serviceNote, addedBy: req.user._id });
  }

  // Finalize on completion: compute final cost + auto-generate invoice
  let invoice = null;
  if (booking.status === 'Completed') {
    const totals = booking.computeTotals();
    booking.finalCost = totals.total;
    await booking.save();
    invoice = await generateInvoice(booking);
    await notify(booking.customer, {
      title: 'Invoice Generated',
      message: `Invoice ${invoice.invoiceNumber} of ₹${invoice.totalAmount.toFixed(2)} for booking ${booking.bookingId} is ready.`,
      type: 'payment',
      link: `/customer/invoices/${invoice._id}`,
    });
  } else {
    await booking.save();
  }

  const populated = await ServiceBooking.findById(booking._id)
    .populate('vehicle')
    .populate('customer', 'name email phone')
    .populate('mechanic', 'name specialization')
    .populate('statusHistory.updatedBy', 'name role')
    .populate('serviceNotes.addedBy', 'name role');
  res.json({ success: true, message, data: { booking: populated, totals: booking.computeTotals(), invoice } });
});

// DELETE /api/bookings/:id — admin hard-cancel/remove
exports.deleteBooking = asyncHandler(async (req, res) => {
  const booking = await ServiceBooking.findById(req.params.id);
  if (!booking) throw new ApiError('Booking not found.', 404);
  if (booking.status === 'Completed') throw new ApiError('Completed bookings cannot be deleted. Cancel or archive instead.', 400);
  await booking.deleteOne();
  res.json({ success: true, message: 'Booking deleted successfully.' });
});
