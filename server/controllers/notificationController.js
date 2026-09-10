const Notification = require('../models/Notification');
const { asyncHandler, ApiError } = require('../middleware/error');

// GET /api/notifications
exports.getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 15, unread } = req.query;
  const query = { user: req.user._id };
  if (unread === 'true') query.isRead = false;
  const pageN = Math.max(1, parseInt(page));
  const limitN = Math.min(50, Math.max(1, parseInt(limit)));
  const total = await Notification.countDocuments(query);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  const notifications = await Notification.find(query)
    .sort('-createdAt')
    .skip((pageN - 1) * limitN)
    .limit(limitN);
  res.json({
    success: true,
    message: 'Notifications fetched.',
    data: { notifications, unreadCount, pagination: { total, page: pageN, pages: Math.ceil(total / limitN), limit: limitN } },
  });
});

// PUT /api/notifications/:id/read
exports.markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, user: req.user._id });
  if (!notification) throw new ApiError('Notification not found.', 404);
  notification.isRead = true;
  await notification.save();
  res.json({ success: true, message: 'Notification marked as read.', data: { notification } });
});

// PUT /api/notifications/read-all
exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All notifications marked as read.' });
});
