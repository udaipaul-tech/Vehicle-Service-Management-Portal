const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { asyncHandler, ApiError } = require('../middleware/error');

const sanitize = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  address: u.address,
  specialization: u.specialization,
  experienceYears: u.experienceYears,
  isActive: u.isActive,
  createdAt: u.createdAt,
});

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password) throw new ApiError('Name, email and password are required.', 400);
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError('An account with this email already exists.', 400);
  // Public registration is always customer; mechanics/admins are created by admin
  const user = await User.create({ name, email, password, phone, address, role: 'customer' });
  res.status(201).json({
    success: true,
    message: 'Registration successful. Welcome to VSMP!',
    data: { user: sanitize(user), token: generateToken(user._id) },
  });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError('Email and password are required.', 400);
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new ApiError('Invalid email or password.', 401);
  if (!user.isActive) throw new ApiError('Your account has been deactivated. Contact support.', 403);
  res.json({
    success: true,
    message: 'Login successful.',
    data: { user: sanitize(user), token: generateToken(user._id) },
  });
});

// POST /api/auth/logout (stateless JWT — client discards token)
exports.logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

// GET /api/auth/profile
exports.getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Profile fetched.', data: { user: sanitize(req.user) } });
});

// PUT /api/auth/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;
  const user = await User.findById(req.user._id);
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (address !== undefined) user.address = address;
  await user.save();
  res.json({ success: true, message: 'Profile updated successfully.', data: { user: sanitize(user) } });
});

// PUT /api/auth/change-password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new ApiError('Current and new password are required.', 400);
  if (newPassword.length < 6) throw new ApiError('New password must be at least 6 characters.', 400);
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw new ApiError('Current password is incorrect.', 401);
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully.' });
});

// POST /api/auth/forgot-password
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError('Email is required.', 400);
  const user = await User.findOne({ email: email.toLowerCase() });
  // Always respond identically to avoid account enumeration
  const genericMsg = 'If an account exists for this email, a reset link has been generated.';
  if (!user) return res.json({ success: true, message: genericMsg });
  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });
  // In production, email this via Nodemailer. In development we return it so the flow is testable.
  const payload = { success: true, message: genericMsg };
  if (process.env.NODE_ENV === 'development') payload.data = { resetToken };
  res.json(payload);
});

// POST /api/auth/reset-password
exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) throw new ApiError('Token and new password are required.', 400);
  if (password.length < 6) throw new ApiError('Password must be at least 6 characters.', 400);
  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpire: { $gt: Date.now() } });
  if (!user) throw new ApiError('Reset token is invalid or has expired.', 400);
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  res.json({ success: true, message: 'Password reset successful. Please log in.' });
});
