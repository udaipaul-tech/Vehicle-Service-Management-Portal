const Vehicle = require('../models/Vehicle');
const ServiceBooking = require('../models/ServiceBooking');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/error');

// GET /api/customer/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const id = req.user._id;
  const [totalVehicles, upcoming, active, completed] = await Promise.all([
    Vehicle.countDocuments({ owner: id }),
    ServiceBooking.countDocuments({ customer: id, status: { $in: ['Booked', 'Confirmed'] }, preferredDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
    ServiceBooking.countDocuments({
      customer: id,
      status: { $in: ['Vehicle Received', 'Inspection', 'In Progress', 'Waiting for Parts', 'Quality Check', 'Ready for Delivery'] },
    }),
    ServiceBooking.countDocuments({ customer: id, status: 'Completed' }),
  ]);
  const recentBookings = await ServiceBooking.find({ customer: id })
    .populate('vehicle', 'vehicleNumber brand model')
    .populate('mechanic', 'name')
    .sort('-createdAt')
    .limit(6);
  const notifications = await Notification.find({ user: id }).sort('-createdAt').limit(5);
  res.json({
    success: true,
    message: 'Customer dashboard fetched.',
    data: { stats: { totalVehicles, upcoming, active, completed }, recentBookings, notifications },
  });
});
