const mongoose = require('mongoose');
const crypto = require('crypto');

const paymentSchema = new mongoose.Schema(
  {
    transactionId: { type: String, unique: true },
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceBooking' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: ['Cash', 'Card', 'UPI', 'Net Banking', 'Mock'], required: true },
    status: { type: String, enum: ['Pending', 'Success', 'Failed', 'Refunded'], default: 'Pending' },
    gateway: { type: String, default: 'mock' }, // ready for razorpay / stripe
    paidAt: { type: Date },
  },
  { timestamps: true }
);

paymentSchema.pre('save', function () {
  if (!this.transactionId) {
    this.transactionId = `TXN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  }
});

module.exports = mongoose.model('Payment', paymentSchema);
