const Vehicle = require('../models/Vehicle');
const ServiceBooking = require('../models/ServiceBooking');
const { asyncHandler, ApiError } = require('../middleware/error');

// POST /api/vehicles  (customer)
exports.createVehicle = asyncHandler(async (req, res) => {
  const data = { ...req.body, owner: req.user._id };
  const vehicle = await Vehicle.create(data);
  res.status(201).json({ success: true, message: 'Vehicle added successfully.', data: { vehicle } });
});

// GET /api/vehicles  (customer: own | admin: all, with search/filter/pagination)
exports.getVehicles = asyncHandler(async (req, res) => {
  const { search, fuelType, vehicleType, page = 1, limit = 10 } = req.query;
  const query = {};
  if (req.user.role === 'customer') query.owner = req.user._id;
  else if (req.user.role === 'mechanic') throw new ApiError('Mechanics access vehicles through assigned bookings.', 403);
  if (search) {
    query.$or = [
      { vehicleNumber: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { model: { $regex: search, $options: 'i' } },
    ];
  }
  if (fuelType) query.fuelType = fuelType;
  if (vehicleType) query.vehicleType = vehicleType;

  const pageN = Math.max(1, parseInt(page));
  const limitN = Math.min(50, Math.max(1, parseInt(limit)));
  const total = await Vehicle.countDocuments(query);
  const vehicles = await Vehicle.find(query)
    .populate('owner', 'name email phone')
    .sort('-createdAt')
    .skip((pageN - 1) * limitN)
    .limit(limitN);

  res.json({
    success: true,
    message: 'Vehicles fetched.',
    data: { vehicles, pagination: { total, page: pageN, pages: Math.ceil(total / limitN), limit: limitN } },
  });
});

// GET /api/vehicles/:id
exports.getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id).populate('owner', 'name email phone');
  if (!vehicle) throw new ApiError('Vehicle not found.', 404);
  if (req.user.role === 'customer' && String(vehicle.owner._id) !== String(req.user._id)) {
    throw new ApiError('You are not authorized to view this vehicle.', 403);
  }
  res.json({ success: true, message: 'Vehicle fetched.', data: { vehicle } });
});

// PUT /api/vehicles/:id
exports.updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) throw new ApiError('Vehicle not found.', 404);
  if (req.user.role === 'customer' && String(vehicle.owner) !== String(req.user._id)) {
    throw new ApiError('You are not authorized to update this vehicle.', 403);
  }
  const allowed = ['vehicleNumber', 'brand', 'model', 'variant', 'year', 'fuelType', 'vehicleType', 'color', 'mileage', 'insuranceExpiry', 'imageUrl'];
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) vehicle[k] = req.body[k];
  });
  await vehicle.save();
  res.json({ success: true, message: 'Vehicle updated successfully.', data: { vehicle } });
});

// DELETE /api/vehicles/:id
exports.deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) throw new ApiError('Vehicle not found.', 404);
  if (req.user.role === 'customer' && String(vehicle.owner) !== String(req.user._id)) {
    throw new ApiError('You are not authorized to delete this vehicle.', 403);
  }
  const activeBooking = await ServiceBooking.findOne({
    vehicle: vehicle._id,
    status: { $nin: ['Completed', 'Cancelled'] },
  });
  if (activeBooking) throw new ApiError('Cannot delete a vehicle with an active service booking.', 400);
  await vehicle.deleteOne();
  res.json({ success: true, message: 'Vehicle deleted successfully.' });
});
