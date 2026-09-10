const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle number is required'],
      uppercase: true,
      trim: true,
      unique: true,
      maxlength: 20,
    },
    brand: { type: String, required: [true, 'Brand is required'], trim: true, maxlength: 50 },
    model: { type: String, required: [true, 'Model is required'], trim: true, maxlength: 50 },
    variant: { type: String, trim: true, maxlength: 50 },
    year: {
      type: Number,
      required: [true, 'Manufacturing year is required'],
      min: [1980, 'Year must be 1980 or later'],
      max: [new Date().getFullYear() + 1, 'Year cannot be in the future'],
    },
    fuelType: {
      type: String,
      required: true,
      enum: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'],
    },
    vehicleType: {
      type: String,
      required: true,
      enum: ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Motorcycle', 'Scooter', 'Pickup', 'Van', 'Other'],
    },
    color: { type: String, trim: true, maxlength: 30 },
    mileage: { type: Number, min: 0, default: 0 },
    insuranceExpiry: { type: Date },
    imageUrl: { type: String, trim: true },
  },
  { timestamps: true }
);

vehicleSchema.index({ owner: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
