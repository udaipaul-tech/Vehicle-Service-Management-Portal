/* Seed realistic development data for VSMP */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const ServiceBooking = require('../models/ServiceBooking');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const daysAhead = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Clearing existing data...');
  await Promise.all([
    User.deleteMany({}), Vehicle.deleteMany({}), ServiceBooking.deleteMany({}),
    Invoice.deleteMany({}), Payment.deleteMany({}), Notification.deleteMany({}),
  ]);

  console.log('Creating users...');
  const admin = await User.create({
    name: 'Portal Administrator',
    email: process.env.ADMIN_EMAIL || 'admin@vsmp.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    phone: '9810000001',
    role: 'admin',
    address: 'VSMP Head Office, Connaught Place, New Delhi',
  });

  const customersData = [
    { name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9811111111', address: 'Dwarka Sector 10, New Delhi' },
    { name: 'Priya Verma', email: 'priya@example.com', phone: '9822222222', address: 'Lajpat Nagar, New Delhi' },
    { name: 'Amit Patel', email: 'amit@example.com', phone: '9833333333', address: 'Rohini Sector 7, New Delhi' },
    { name: 'Sneha Iyer', email: 'sneha@example.com', phone: '9844444444', address: 'Vasant Kunj, New Delhi' },
    { name: 'Vikram Singh', email: 'vikram@example.com', phone: '9855555555', address: 'Mayur Vihar Phase 1, New Delhi' },
  ];
  const customers = [];
  for (const c of customersData) customers.push(await User.create({ ...c, password: 'Customer@123', role: 'customer' }));

  const mechanicsData = [
    { name: 'Suresh Kumar', email: 'suresh@vsmp.com', phone: '9866666666', specialization: 'Engine & Transmission', experienceYears: 12 },
    { name: 'Ramesh Yadav', email: 'ramesh@vsmp.com', phone: '9877777777', specialization: 'Brakes & Suspension', experienceYears: 8 },
    { name: 'Imran Khan', email: 'imran@vsmp.com', phone: '9888888888', specialization: 'Electrical & AC', experienceYears: 10 },
    { name: 'Gurpreet Singh', email: 'gurpreet@vsmp.com', phone: '9899999999', specialization: 'Tyres & Wheel Alignment', experienceYears: 6 },
    { name: 'Manoj Nair', email: 'manoj@vsmp.com', phone: '9800000000', specialization: 'General Service & Detailing', experienceYears: 9 },
  ];
  const mechanics = [];
  for (const m of mechanicsData) mechanics.push(await User.create({ ...m, password: 'Mechanic@123', role: 'mechanic' }));

  console.log('Creating vehicles...');
  const vehiclesData = [
    { owner: customers[0]._id, vehicleNumber: 'DL01AB1234', brand: 'Maruti Suzuki', model: 'Swift', variant: 'ZXi', year: 2021, fuelType: 'Petrol', vehicleType: 'Hatchback', color: 'Red', mileage: 34200, insuranceExpiry: daysAhead(120) },
    { owner: customers[0]._id, vehicleNumber: 'DL02CD5678', brand: 'Hyundai', model: 'Creta', variant: 'SX(O)', year: 2022, fuelType: 'Diesel', vehicleType: 'SUV', color: 'White', mileage: 21800, insuranceExpiry: daysAhead(200) },
    { owner: customers[1]._id, vehicleNumber: 'DL03EF9012', brand: 'Honda', model: 'City', variant: 'VX CVT', year: 2020, fuelType: 'Petrol', vehicleType: 'Sedan', color: 'Silver', mileage: 47600, insuranceExpiry: daysAhead(45) },
    { owner: customers[1]._id, vehicleNumber: 'DL04GH3456', brand: 'Tata', model: 'Nexon EV', variant: 'XZ+ Lux', year: 2023, fuelType: 'Electric', vehicleType: 'SUV', color: 'Blue', mileage: 12100, insuranceExpiry: daysAhead(300) },
    { owner: customers[2]._id, vehicleNumber: 'DL05IJ7890', brand: 'Toyota', model: 'Innova Crysta', variant: 'GX', year: 2019, fuelType: 'Diesel', vehicleType: 'MUV', color: 'Grey', mileage: 82500, insuranceExpiry: daysAhead(15) },
    { owner: customers[2]._id, vehicleNumber: 'DL06KL2345', brand: 'Royal Enfield', model: 'Classic 350', year: 2022, fuelType: 'Petrol', vehicleType: 'Motorcycle', color: 'Black', mileage: 15400, insuranceExpiry: daysAhead(90) },
    { owner: customers[3]._id, vehicleNumber: 'DL07MN6789', brand: 'Kia', model: 'Seltos', variant: 'HTX', year: 2021, fuelType: 'Petrol', vehicleType: 'SUV', color: 'Orange', mileage: 29900, insuranceExpiry: daysAhead(160) },
    { owner: customers[4]._id, vehicleNumber: 'DL08OP0123', brand: 'Mahindra', model: 'XUV700', variant: 'AX7', year: 2023, fuelType: 'Diesel', vehicleType: 'SUV', color: 'Midnight Black', mileage: 9800, insuranceExpiry: daysAhead(250) },
  ];
  const vehicles = await Vehicle.insertMany(vehiclesData);

  console.log('Creating service bookings...');
  const mkHistory = (steps, by) => steps.map(([status, note, d]) => ({ status, note, updatedBy: by, at: d }));

  const bookings = [];

  // 1. Completed + Paid
  bookings.push(await ServiceBooking.create({
    customer: customers[0]._id, vehicle: vehicles[0]._id, mechanic: mechanics[0]._id,
    serviceType: 'General Service', preferredDate: daysAgo(20), preferredTime: '10:00 AM', pickupRequired: true,
    description: 'Regular 30k km service. Slight vibration at high speed.', currentMileage: 33800,
    status: 'Completed', completedAt: daysAgo(17),
    partsUsed: [
      { name: 'Engine Oil 5W-30 (3.5L)', quantity: 1, unitPrice: 2400 },
      { name: 'Oil Filter', quantity: 1, unitPrice: 350 },
      { name: 'Air Filter', quantity: 1, unitPrice: 550 },
    ],
    labourCharges: 1200, serviceCharges: 800, estimatedCost: 5500, estimatedCompletionDate: daysAgo(17),
    serviceNotes: [{ note: 'Vibration was due to unbalanced front wheels — balanced both.', addedBy: mechanics[0]._id, at: daysAgo(18) }],
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(20)],
      ['Confirmed', 'Mechanic Suresh Kumar assigned', daysAgo(20)],
      ['Vehicle Received', 'Vehicle picked up from customer', daysAgo(19)],
      ['Inspection', 'Initial inspection done', daysAgo(19)],
      ['In Progress', 'Service in progress', daysAgo(18)],
      ['Quality Check', 'Final checks', daysAgo(17)],
      ['Ready for Delivery', 'Vehicle ready', daysAgo(17)],
      ['Completed', 'Delivered to customer', daysAgo(17)],
    ], admin._id),
  }));

  // 2. Completed + Pending payment
  bookings.push(await ServiceBooking.create({
    customer: customers[1]._id, vehicle: vehicles[2]._id, mechanic: mechanics[1]._id,
    serviceType: 'Brake Service', preferredDate: daysAgo(10), preferredTime: '11:30 AM',
    description: 'Squealing noise while braking, pedal feels spongy.', currentMileage: 47200,
    status: 'Completed', completedAt: daysAgo(8),
    partsUsed: [
      { name: 'Front Brake Pads (Set)', quantity: 1, unitPrice: 2800 },
      { name: 'Brake Fluid DOT4 (500ml)', quantity: 2, unitPrice: 450 },
    ],
    labourCharges: 1500, serviceCharges: 500, estimatedCost: 6000,
    serviceNotes: [{ note: 'Replaced worn front pads, bled brake lines. Rear pads at 60%, fine for now.', addedBy: mechanics[1]._id, at: daysAgo(9) }],
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(10)],
      ['Confirmed', 'Mechanic Ramesh Yadav assigned', daysAgo(10)],
      ['Vehicle Received', 'Dropped at workshop', daysAgo(9)],
      ['In Progress', 'Brake job underway', daysAgo(9)],
      ['Completed', 'Delivered', daysAgo(8)],
    ], admin._id),
  }));

  // 3. In Progress
  bookings.push(await ServiceBooking.create({
    customer: customers[2]._id, vehicle: vehicles[4]._id, mechanic: mechanics[0]._id,
    serviceType: 'Engine Repair', preferredDate: daysAgo(3), preferredTime: '09:00 AM', pickupRequired: true,
    description: 'Engine overheating on long drives, coolant level dropping.', currentMileage: 82500,
    status: 'In Progress',
    partsUsed: [{ name: 'Radiator Hose Kit', quantity: 1, unitPrice: 1800 }],
    labourCharges: 2500, serviceCharges: 1000, estimatedCost: 9000, estimatedCompletionDate: daysAhead(2),
    serviceNotes: [{ note: 'Found leaking upper radiator hose. Pressure-testing cooling system.', addedBy: mechanics[0]._id, at: daysAgo(1) }],
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(3)],
      ['Confirmed', 'Mechanic Suresh Kumar assigned', daysAgo(3)],
      ['Vehicle Received', 'Vehicle picked up', daysAgo(2)],
      ['Inspection', 'Diagnosing overheating', daysAgo(2)],
      ['In Progress', 'Repair started', daysAgo(1)],
    ], admin._id),
  }));

  // 4. Waiting for Parts
  bookings.push(await ServiceBooking.create({
    customer: customers[3]._id, vehicle: vehicles[6]._id, mechanic: mechanics[2]._id,
    serviceType: 'AC Repair', preferredDate: daysAgo(4), preferredTime: '02:00 PM',
    description: 'AC not cooling, blower works fine.', currentMileage: 29900,
    status: 'Waiting for Parts',
    labourCharges: 1800, serviceCharges: 600, estimatedCost: 7500, estimatedCompletionDate: daysAhead(3),
    serviceNotes: [{ note: 'Compressor clutch failed. OEM part ordered, ETA 2 days.', addedBy: mechanics[2]._id, at: daysAgo(2) }],
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(4)],
      ['Confirmed', 'Mechanic Imran Khan assigned', daysAgo(4)],
      ['Vehicle Received', 'Dropped at workshop', daysAgo(3)],
      ['Inspection', 'AC system diagnosis', daysAgo(3)],
      ['Waiting for Parts', 'Compressor clutch on order', daysAgo(2)],
    ], admin._id),
  }));

  // 5. Ready for Delivery
  bookings.push(await ServiceBooking.create({
    customer: customers[4]._id, vehicle: vehicles[7]._id, mechanic: mechanics[3]._id,
    serviceType: 'Wheel Alignment', preferredDate: daysAgo(2), preferredTime: '04:00 PM',
    description: 'Car pulls slightly to the left.', currentMileage: 9800,
    status: 'Ready for Delivery',
    labourCharges: 900, serviceCharges: 300, estimatedCost: 1400,
    serviceNotes: [{ note: 'Alignment corrected, rotated tyres as well.', addedBy: mechanics[3]._id, at: daysAgo(1) }],
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(2)],
      ['Confirmed', 'Mechanic Gurpreet Singh assigned', daysAgo(2)],
      ['Vehicle Received', 'At workshop', daysAgo(1)],
      ['In Progress', 'Alignment in progress', daysAgo(1)],
      ['Quality Check', 'Test drive done', daysAgo(1)],
      ['Ready for Delivery', 'Awaiting customer pickup', daysAgo(0)],
    ], admin._id),
  }));

  // 6. Confirmed (assigned, not started)
  bookings.push(await ServiceBooking.create({
    customer: customers[1]._id, vehicle: vehicles[3]._id, mechanic: mechanics[4]._id,
    serviceType: 'Full Inspection', preferredDate: daysAhead(2), preferredTime: '10:30 AM', pickupRequired: true,
    description: 'Pre-road-trip full checkup for EV.', currentMileage: 12100,
    status: 'Confirmed', estimatedCost: 1500,
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(1)],
      ['Confirmed', 'Mechanic Manoj Nair assigned', daysAgo(0)],
    ], admin._id),
  }));

  // 7. Booked (needs admin review)
  bookings.push(await ServiceBooking.create({
    customer: customers[0]._id, vehicle: vehicles[1]._id,
    serviceType: 'Oil Change', preferredDate: daysAhead(3), preferredTime: '12:00 PM',
    description: 'Due for oil change as per schedule.', currentMileage: 21800,
    status: 'Booked',
    statusHistory: mkHistory([['Booked', 'Service booked by customer', daysAgo(0)]], customers[0]._id),
  }));

  // 8. Booked
  bookings.push(await ServiceBooking.create({
    customer: customers[2]._id, vehicle: vehicles[5]._id,
    serviceType: 'Tyre Service', preferredDate: daysAhead(4), preferredTime: '05:00 PM',
    description: 'Rear tyre losing pressure slowly.', currentMileage: 15400,
    status: 'Booked',
    statusHistory: mkHistory([['Booked', 'Service booked by customer', daysAgo(0)]], customers[2]._id),
  }));

  // 9. Cancelled
  bookings.push(await ServiceBooking.create({
    customer: customers[3]._id, vehicle: vehicles[6]._id,
    serviceType: 'Car Wash', preferredDate: daysAgo(6), preferredTime: '03:00 PM',
    description: 'Deep interior + exterior wash.',
    status: 'Cancelled', cancelledReason: 'Customer rescheduled plans',
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(7)],
      ['Cancelled', 'Customer rescheduled plans', daysAgo(6)],
    ], customers[3]._id),
  }));

  // 10. Completed older (for revenue history)
  bookings.push(await ServiceBooking.create({
    customer: customers[4]._id, vehicle: vehicles[7]._id, mechanic: mechanics[4]._id,
    serviceType: 'General Service', preferredDate: daysAgo(50), preferredTime: '09:30 AM',
    description: 'First free service.', currentMileage: 5100,
    status: 'Completed', completedAt: daysAgo(48),
    partsUsed: [{ name: 'Engine Oil 0W-20 (4L)', quantity: 1, unitPrice: 3200 }],
    labourCharges: 0, serviceCharges: 500,
    statusHistory: mkHistory([
      ['Booked', 'Service booked by customer', daysAgo(50)],
      ['Confirmed', 'Assigned', daysAgo(50)],
      ['Completed', 'Delivered', daysAgo(48)],
    ], admin._id),
  }));

  console.log('Creating invoices & payments...');
  const invoiceFor = async (booking, paid, paidDaysAgo, method) => {
    const totals = booking.computeTotals();
    booking.finalCost = totals.total;
    await booking.save();
    const inv = await Invoice.create({
      booking: booking._id, customer: booking.customer, vehicle: booking.vehicle,
      partsUsed: booking.partsUsed, partsTotal: totals.partsTotal,
      labourCharges: totals.labourCharges, serviceCharges: totals.serviceCharges,
      subtotal: totals.subtotal, taxRate: booking.taxRate, tax: totals.tax, totalAmount: totals.total,
      paymentStatus: paid ? 'Paid' : 'Pending',
      paymentMethod: paid ? method : null,
      paymentDate: paid ? daysAgo(paidDaysAgo) : null,
    });
    if (paid) {
      await Payment.create({
        invoice: inv._id, booking: booking._id, customer: booking.customer,
        amount: inv.totalAmount, method, status: 'Success', paidAt: daysAgo(paidDaysAgo),
      });
    }
    return inv;
  };
  await invoiceFor(bookings[0], true, 16, 'UPI');
  await invoiceFor(bookings[1], false);
  await invoiceFor(bookings[9], true, 47, 'Card');

  console.log('Creating notifications...');
  await Notification.insertMany([
    { user: customers[0]._id, title: 'Booking Confirmed', message: `Your booking ${bookings[6].bookingId} (Oil Change) has been received.`, type: 'booking', link: `/customer/bookings/${bookings[6]._id}` },
    { user: customers[0]._id, title: 'Invoice Generated', message: `Invoice for booking ${bookings[0].bookingId} is ready.`, type: 'payment', isRead: true },
    { user: customers[1]._id, title: 'Invoice Pending', message: `Invoice for brake service ${bookings[1].bookingId} is awaiting payment.`, type: 'payment' },
    { user: customers[2]._id, title: 'Service Status Updated', message: `Booking ${bookings[2].bookingId} is now: In Progress.`, type: 'status', link: `/customer/bookings/${bookings[2]._id}` },
    { user: customers[3]._id, title: 'Waiting for Parts', message: `Booking ${bookings[3].bookingId}: compressor clutch on order.`, type: 'status' },
    { user: customers[4]._id, title: 'Vehicle Ready for Delivery', message: `Booking ${bookings[4].bookingId} is ready for pickup.`, type: 'status', link: `/customer/bookings/${bookings[4]._id}` },
    { user: mechanics[0]._id, title: 'New Job Assigned', message: `You have been assigned booking ${bookings[2].bookingId} (Engine Repair).`, type: 'assignment', link: `/mechanic/jobs/${bookings[2]._id}` },
    { user: mechanics[2]._id, title: 'New Job Assigned', message: `You have been assigned booking ${bookings[3].bookingId} (AC Repair).`, type: 'assignment' },
    { user: admin._id, title: 'New Service Booking', message: `Rahul Sharma booked Oil Change — ${bookings[6].bookingId}.`, type: 'booking', link: `/admin/bookings/${bookings[6]._id}` },
    { user: admin._id, title: 'New Service Booking', message: `Amit Patel booked Tyre Service — ${bookings[7].bookingId}.`, type: 'booking', link: `/admin/bookings/${bookings[7]._id}` },
  ]);

  console.log('\n✅ Seed complete!');
  console.log('--- Development accounts ---');
  console.log(`Admin:    ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  console.log('Customer: rahul@example.com / Customer@123 (and priya@, amit@, sneha@, vikram@example.com)');
  console.log('Mechanic: suresh@vsmp.com / Mechanic@123 (and ramesh@, imran@, gurpreet@, manoj@vsmp.com)');
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
