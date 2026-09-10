const mongoose = require('mongoose');

const SERVICE_TYPES = [
  'General Service',
  'Oil Change',
  'Engine Repair',
  'Brake Service',
  'Battery Replacement',
  'AC Repair',
  'Tyre Service',
  'Wheel Alignment',
  'Car Wash',
  'Full Inspection',
  'Custom Service',
];

const STATUSES = [
  'Booked',
  'Confirmed',
  'Vehicle Received',
  'Inspection',
  'In Progress',
  'Waiting for Parts',
  'Quality Check',
  'Ready for Delivery',
  'Completed',
  'Cancelled',
];

const partSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, min: 0 },
  },
  { _id: true }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    mechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    serviceType: { type: String, required: true, enum: SERVICE_TYPES },
    preferredDate: { type: Date, required: [true, 'Preferred date is required'] },
    preferredTime: { type: String, required: [true, 'Preferred time is required'], trim: true },
    pickupRequired: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 1000 },
    currentMileage: { type: Number, min: 0 },
    imageUrl: { type: String, trim: true },
    status: { type: String, enum: STATUSES, default: 'Booked' },
    statusHistory: [
      {
        status: { type: String, enum: STATUSES, required: true },
        note: { type: String, trim: true, maxlength: 500 },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
      },
    ],
    serviceNotes: [
      {
        note: { type: String, required: true, trim: true, maxlength: 1000 },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
      },
    ],
    partsUsed: [partSchema],
    labourCharges: { type: Number, min: 0, default: 0 },
    serviceCharges: { type: Number, min: 0, default: 0 },
    taxRate: { type: Number, min: 0, max: 100, default: Number(process.env.TAX_RATE || 18) },
    estimatedCost: { type: Number, min: 0, default: 0 },
    estimatedCompletionDate: { type: Date },
    finalCost: { type: Number, min: 0, default: 0 },
    completedAt: { type: Date },
    cancelledReason: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1, status: 1 });
bookingSchema.index({ mechanic: 1, status: 1 });
bookingSchema.index({ createdAt: -1 });

bookingSchema.statics.SERVICE_TYPES = SERVICE_TYPES;
bookingSchema.statics.STATUSES = STATUSES;

// Compute part totals + final cost consistently on the backend
bookingSchema.methods.computeTotals = function () {
  let partsTotal = 0;
  (this.partsUsed || []).forEach((p) => {
    p.totalPrice = Math.round(p.quantity * p.unitPrice * 100) / 100;
    partsTotal += p.totalPrice;
  });
  const subtotal = partsTotal + (this.labourCharges || 0) + (this.serviceCharges || 0);
  const tax = Math.round(subtotal * (this.taxRate || 0)) / 100;
  return {
    partsTotal: Math.round(partsTotal * 100) / 100,
    labourCharges: this.labourCharges || 0,
    serviceCharges: this.serviceCharges || 0,
    subtotal: Math.round(subtotal * 100) / 100,
    tax: Math.round(tax * 100) / 100,
    total: Math.round((subtotal + tax) * 100) / 100,
  };
};

bookingSchema.pre('save', async function () {
  if (!this.bookingId) {
    const count = await this.constructor.countDocuments();
    this.bookingId = `VSMP-${String(count + 1001).padStart(5, '0')}`;
  }
});

module.exports = mongoose.model('ServiceBooking', bookingSchema);
