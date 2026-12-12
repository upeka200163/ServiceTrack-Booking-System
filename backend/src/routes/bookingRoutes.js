const express = require('express');
const Booking = require('../models/Booking');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// Predefined Service Catalog
const SERVICES = [
  {
    id: 'srv-web-dev',
    name: 'Full-Stack Web Consultation',
    duration: '60 mins',
    price: 50,
    description: 'Architecture planning, tech stack selection, and project roadmap.',
  },
  {
    id: 'srv-ui-ux',
    name: 'UI/UX Design & Figma Audit',
    duration: '45 mins',
    price: 40,
    description: 'Complete review of wireframes, user flows, and responsive design.',
  },
  {
    id: 'srv-qa-audit',
    name: 'QA Testing & Bug Fix Session',
    duration: '60 mins',
    price: 45,
    description: 'Manual/automated test strategy and critical bug resolution.',
  },
  {
    id: 'srv-devops',
    name: 'CI/CD & Docker Deployment Setup',
    duration: '90 mins',
    price: 75,
    description: 'GitHub Actions pipelines, containerization, and cloud deployment.',
  },
];

// @route   GET /api/bookings/services
// @desc    Get available services & time slots
router.get('/services', (req, res) => {
  res.status(200).json({
    success: true,
    services: SERVICES,
    timeSlots: ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM'],
  });
});

// @route   POST /api/bookings
// @desc    Create a new service booking (Client)
router.post('/', protect, async (req, res) => {
  try {
    const { serviceId, bookingDate, timeSlot, notes } = req.body;

    if (!serviceId || !bookingDate || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Service, date, and time slot are required',
      });
    }

    const selectedService = SERVICES.find((s) => s.id === serviceId);
    if (!selectedService) {
      return res.status(404).json({ success: false, message: 'Selected service not found' });
    }

    // Prevent double-booking on the same date & time slot (unless previous was Cancelled)
    const existingSlot = await Booking.findOne({
      bookingDate,
      timeSlot,
      status: { $ne: 'Cancelled' },
    });

    if (existingSlot) {
      return res.status(409).json({
        success: false,
        message: `Time slot ${timeSlot} on ${bookingDate} is already booked. Please choose another slot.`,
      });
    }

    const booking = await Booking.create({
      client: req.user._id,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      price: selectedService.price,
      bookingDate,
      timeSlot,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully! Status: Pending confirmation.',
      booking,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/bookings/my
// @desc    Get logged-in client's bookings (Status Tracker)
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ client: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PATCH /api/bookings/:id/cancel
// @desc    Allow client to cancel their own pending booking
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/bookings/all
// @desc    Get all bookings across all clients (Admin Only)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('client', 'fullName email phone')
      .sort({ bookingDate: 1, timeSlot: 1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PATCH /api/bookings/:id/status
// @desc    Update booking status (Admin Only)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('client', 'fullName email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      booking,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;