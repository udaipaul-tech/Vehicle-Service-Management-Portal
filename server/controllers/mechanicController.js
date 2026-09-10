const User = require('../models/User');
const ServiceBooking = require('../models/ServiceBooking');
const { asyncHandler, ApiError } = require('../middleware/error');

// GET /api/mechanics (admin; also used for assignment dropdown)
exports.getMechanics = asyncHandler(async (req, res) => {
  const { search, active, page = 1, limit = 10 } = req.query;
  const query = { role: 'mechanic' };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { specialization: { $regex: search, $options: 'i' } },
    ];
  }
  if (active === 'true') query.isActive = true;
  if (active === 'false') query.isActive = false;

  const pageN = Math.max(1, parseInt(page));
  const limitN = Math.min(100, Math.max(1, parseInt(limit)));
  const total = await User.countDocuments(query);
  const mechanics = await User.find(query).sort('-createdAt').skip((pageN - 1) * limitN).limit(limitN);

  // attach workload stats
  const withStats = await Promise.all(
    mechanics.map(async (m) => {
      const activeJobs = await ServiceBooking.countDocuments({ mechanic: m._id, status: { $nin: ['Completed', 'Cancelled'] } });
      const completedJobs = await ServiceBooking.countDocuments({ mechanic: m._id, status: 'Completed' });
      return { ...m.toObject(), activeJobs, completedJobs };
    })
  );

  res.json({
    success: true,
    message: 'Mechanics fetched.',
    data: { mechanics: withStats, pagination: { total, page: pageN, pages: Math.ceil(total / limitN), limit: limitN } },
  });
});

// POST /api/mechanics (admin)
exports.createMechanic = asyncHandler(async (req, res) => {
  const { name, email, password, phone, specialization, experienceYears, address } = req.body;
  if (!name || !email || !password) throw new ApiError('Name, email and password are required.', 400);
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError('An account with this email already exists.', 400);
  const mechanic = await User.create({ name, email, password, phone, specialization, experienceYears, address, role: 'mechanic' });
  const obj = mechanic.toObject();
  delete obj.password;
  res.status(201).json({ success: true, message: 'Mechanic added successfully.', data: { mechanic: obj } });
});

// PUT /api/mechanics/:id (admin)
exports.updateMechanic = asyncHandler(async (req, res) => {
  const mechanic = await User.findOne({ _id: req.params.id, role: 'mechanic' });
  if (!mechanic) throw new ApiError('Mechanic not found.', 404);
  const allowed = ['name', 'phone', 'specialization', 'experienceYears', 'address', 'isActive'];
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) mechanic[k] = req.body[k];
  });
  if (req.body.password) mechanic.password = req.body.password;
  await mechanic.save();
  const obj = mechanic.toObject();
  delete obj.password;
  res.json({ success: true, message: 'Mechanic updated successfully.', data: { mechanic: obj } });
});

// DELETE /api/mechanics/:id (admin) — deactivate rather than destroy history
exports.deleteMechanic = asyncHandler(async (req, res) => {
  const mechanic = await User.findOne({ _id: req.params.id, role: 'mechanic' });
  if (!mechanic) throw new ApiError('Mechanic not found.', 404);
  const activeJobs = await ServiceBooking.countDocuments({ mechanic: mechanic._id, status: { $nin: ['Completed', 'Cancelled'] } });
  if (activeJobs > 0) throw new ApiError('Mechanic has active jobs. Reassign them before deactivating.', 400);
  mechanic.isActive = false;
  await mechanic.save();
  res.json({ success: true, message: 'Mechanic deactivated successfully.' });
});

// GET /api/mechanics/dashboard (mechanic — own stats)
exports.getMechanicDashboard = asyncHandler(async (req, res) => {
  const id = req.user._id;
  const [assigned, pending, inProgress, completed] = await Promise.all([
    ServiceBooking.countDocuments({ mechanic: id, status: { $nin: ['Cancelled'] } }),
    ServiceBooking.countDocuments({ mechanic: id, status: { $in: ['Confirmed', 'Vehicle Received'] } }),
    ServiceBooking.countDocuments({ mechanic: id, status: { $in: ['Inspection', 'In Progress', 'Waiting for Parts', 'Quality Check', 'Ready for Delivery'] } }),
    ServiceBooking.countDocuments({ mechanic: id, status: 'Completed' }),
  ]);
  const recentJobs = await ServiceBooking.find({ mechanic: id })
    .populate('vehicle', 'vehicleNumber brand model')
    .populate('customer', 'name phone')
    .sort('-updatedAt')
    .limit(6);
  res.json({
    success: true,
    message: 'Mechanic dashboard fetched.',
    data: { stats: { assigned, pending, inProgress, completed }, recentJobs },
  });
});
