const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceBooking', required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    partsUsed: [
      {
        name: String,
        quantity: Number,
        unitPrice: Number,
        totalPrice: Number,
      },
    ],
    partsTotal: { type: Number, min: 0, default: 0 },
    labourCharges: { type: Number, min: 0, default: 0 },
    serviceCharges: { type: Number, min: 0, default: 0 },
    subtotal: { type: Number, min: 0, default: 0 },
    taxRate: { type: Number, min: 0, default: 0 },
    tax: { type: Number, min: 0, default: 0 },
    totalAmount: { type: Number, min: 0, default: 0 },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed', 'Refunded'], default: 'Pending' },
    paymentMethod: { type: String, enum: ['Cash', 'Card', 'UPI', 'Net Banking', 'Mock', null], default: null },
    paymentDate: { type: Date },
  },
  { timestamps: true }
);

invoiceSchema.index({ customer: 1 });

invoiceSchema.pre('save', async function () {
  if (!this.invoiceNumber) {
    const count = await this.constructor.countDocuments();
    this.invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;
  }
});

module.exports = mongoose.model('Invoice', invoiceSchema);
