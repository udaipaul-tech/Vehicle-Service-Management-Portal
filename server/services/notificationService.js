const Notification = require('../models/Notification');

// Create an in-app notification (email hook can be added via Nodemailer here)
const notify = async (userId, { title, message, type = 'general', link }) => {
  try {
    await Notification.create({ user: userId, title, message, type, link });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

module.exports = { notify };
