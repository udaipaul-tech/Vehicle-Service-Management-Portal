const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const ServiceBooking = require('../models/ServiceBooking');
const Invoice = require('../models/Invoice');
const { asyncHandler, ApiError } = require('../middleware/error');

// GET /api/admin/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const [totalCustomers, totalMechanics, totalVehicles, totalBookings, pendingServices, activeServices, completedServices] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'mechanic', isActive: true }),
      Vehicle.countDocuments(),
      ServiceBooking.countDocuments(),
      ServiceBooking.countDocuments({ status: { $in: ['Booked', 'Confirmed'] } }),
      ServiceBooking.countDocuments({
        status: { $in: ['Vehicle Received', 'Inspection', 'In Progress', 'Waiting for Parts', 'Quality Check', 'Ready for Delivery'] },
      }),
      ServiceBooking.countDocuments({ status: 'Completed' }),
    ]);

  // Monthly revenue for last 6 months (paid invoices)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);
  const revenueAgg = await Invoice.aggregate([
    { $match: { paymentStatus: 'Paid', paymentDate: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { y: { $year: '$paymentDate' }, m: { $month: '$paymentDate' } },
        revenue: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.y': 1, '_id.m': 1 } },
  ]);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyRevenue = [];
  const cursor = new Date(sixMonthsAgo);
  const now = new Date();
  while (cursor <= now) {
    const found = revenueAgg.find((r) => r._id.y === cursor.getFullYear() && r._id.m === cursor.getMonth() + 1);
    monthlyRevenue.push({
      month: `${monthNames[cursor.getMonth()]} ${String(cursor.getFullYear()).slice(2)}`,
      revenue: found ? Math.round(found.revenue * 100) / 100 : 0,
      invoices: found ? found.count : 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  const thisMonthRevenue = monthlyRevenue.length ? monthlyRevenue[monthlyRevenue.length - 1].revenue : 0;

  // Bookings by status (for chart)
  const statusAgg = await ServiceBooking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const bookingsByStatus = statusAgg.map((s) => ({ status: s._id, count: s.count }));

  // Bookings by service type
  const typeAgg = await ServiceBooking.aggregate([
    { $group: { _id: '$serviceType', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 6 },
  ]);
  const bookingsByType = typeAgg.map((s) => ({ type: s._id, count: s.count }));

  const recentBookings = await ServiceBooking.find()
    .populate('vehicle', 'vehicleNumber brand model')
    .populate('customer', 'name')
    .populate('mechanic', 'name')
    .sort('-createdAt')
    .limit(8);

  res.json({
    success: true,
    message: 'Dashboard fetched.',
    data: {
      stats: { totalCustomers, totalMechanics, totalVehicles, totalBookings, pendingServices, activeServices, completedServices, thisMonthRevenue },
      monthlyRevenue,
      bookingsByStatus,
      bookingsByType,
      recentBookings,
    },
  });
});

// GET /api/admin/customers
exports.getCustomers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 10 } = req.query;
  const query = { role: 'customer' };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }
  const pageN = Math.max(1, parseInt(page));
  const limitN = Math.min(50, Math.max(1, parseInt(limit)));
  const total = await User.countDocuments(query);
  const customers = await User.find(query).sort('-createdAt').skip((pageN - 1) * limitN).limit(limitN);
  const withStats = await Promise.all(
    customers.map(async (c) => {
      const vehicles = await Vehicle.countDocuments({ owner: c._id });
      const bookings = await ServiceBooking.countDocuments({ customer: c._id });
      return { ...c.toObject(), vehicleCount: vehicles, bookingCount: bookings };
    })
  );
  res.json({
    success: true,
    message: 'Customers fetched.',
    data: { customers: withStats, pagination: { total, page: pageN, pages: Math.ceil(total / limitN), limit: limitN } },
  });
});

// GET /api/admin/customers/:id
exports.getCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new ApiError('Customer not found.', 404);
  const vehicles = await Vehicle.find({ owner: customer._id });
  const bookings = await ServiceBooking.find({ customer: customer._id })
    .populate('vehicle', 'vehicleNumber brand model')
    .populate('mechanic', 'name')
    .sort('-createdAt')
    .limit(20);
  res.json({ success: true, message: 'Customer details fetched.', data: { customer, vehicles, bookings } });
});

// PUT /api/admin/customers/:id — update / activate / deactivate
exports.updateCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new ApiError('Customer not found.', 404);
  const allowed = ['name', 'phone', 'address', 'isActive'];
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) customer[k] = req.body[k];
  });
  await customer.save();
  res.json({ success: true, message: 'Customer updated successfully.', data: { customer } });
});
