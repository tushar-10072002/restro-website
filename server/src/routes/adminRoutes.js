import { Router } from 'express';
import {
  getAdminStats,
  getAdminBookings,
  updateBookingStatus,
  deleteBooking,
  getAdminMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getAdminReviews,
  approveReview,
  rejectReview,
  deleteReview,
  menuItemSchema,
  updateBookingStatusSchema,
} from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// All admin routes strictly require ADMIN role
router.use(authenticateToken, requireRole('ADMIN'));

// Stats & Overview
router.get('/stats', getAdminStats);

// Bookings Moderation
router.get('/bookings', getAdminBookings);
router.patch('/bookings/:id/status', validate(updateBookingStatusSchema), updateBookingStatus);
router.delete('/bookings/:id', deleteBooking);

// Menu Manager
router.get('/menu', getAdminMenu);
router.post('/menu', validate(menuItemSchema), createMenuItem);
router.put('/menu/:id', validate(menuItemSchema.partial()), updateMenuItem);
router.delete('/menu/:id', deleteMenuItem);

// Reviews Moderation
router.get('/reviews', getAdminReviews);
router.patch('/reviews/:id/approve', approveReview);
router.patch('/reviews/:id/reject', rejectReview);
router.delete('/reviews/:id', deleteReview);

export default router;
