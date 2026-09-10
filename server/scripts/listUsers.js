require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.find().select('email name role password isActive').lean();
  console.log('Users:', users);
  await mongoose.disconnect();
})();
