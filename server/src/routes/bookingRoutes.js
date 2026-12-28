import { Router } from 'express';
import {
  createBooking,
  getAvailability,
  getBookings,
  getMyBookings,
  cancelBooking,
  rescheduleBooking,
  createBookingSchema,
  availabilityQuerySchema,
  rescheduleBookingSchema,
} from '../controllers/bookingController.js';
import { validate } from '../middleware/validate.js';
import { authenticateToken, optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Availability query endpoint
router.get('/availability', validate(availabilityQuerySchema, 'query'), getAvailability);

// Authenticated user's bookings
router.get('/my-bookings', authenticateToken, getMyBookings);

// Cancel booking (User or Admin)
router.patch('/:id/cancel', authenticateToken, cancelBooking);

// Reschedule booking (User or Admin)
router.patch(
  '/:id/reschedule',
  authenticateToken,
  validate(rescheduleBookingSchema, 'body'),
  rescheduleBooking
);

// Create new reservation endpoint (optionalAuth to attach user if logged in)
router.post('/', optionalAuth, validate(createBookingSchema, 'body'), createBooking);

// Query all bookings (Internal/Admin)
router.get('/', optionalAuth, getBookings);

export default router;
