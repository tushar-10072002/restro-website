import { Router } from 'express';
import {
  getPublicReviews,
  submitReview,
  createReviewSchema,
} from '../controllers/reviewController.js';
import { validate } from '../middleware/validate.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

// Public: Fetch approved reviews
router.get('/', getPublicReviews);

// Authenticated: Submit review for moderation
router.post('/', authenticateToken, validate(createReviewSchema), submitReview);

export default router;
