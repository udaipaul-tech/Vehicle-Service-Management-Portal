const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { chat } = require('../controllers/assistantController');

// Optional auth: attach user if a valid token is present, otherwise continue as guest
const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) token = req.headers.authorization.split(' ')[1];
    if (!token && req.headers['x-auth-token']) token = req.headers['x-auth-token'].replace(/^Bearer\s+/i, '');
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) req.user = user;
    }
  } catch { /* guest */ }
  next();
};

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Slow down a little — try again in a minute.' },
});

router.post('/chat', chatLimiter, optionalAuth, chat);

module.exports = router;
