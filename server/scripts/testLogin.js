require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email: 'admin@vsmp.com' }).select('+password');
  console.log('Found user:', !!user);
  if (user) {
    const ok = await user.matchPassword('Admin@123');
    console.log('Password match:', ok);
  }
  await mongoose.disconnect();
})();
