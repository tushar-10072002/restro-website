import { z } from 'zod';
import prisma, { isPrismaConnected } from '../prisma/client.js';
import { inMemoryReviews } from './adminController.js';

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be at least 1 star').max(5, 'Maximum rating is 5 stars'),
  review: z.string().min(5, 'Review must be at least 5 characters long').max(1000, 'Review cannot exceed 1000 characters'),
  location: z.string().max(100).optional().nullable(),
});

/**
 * GET /api/reviews (Public: only returns approved reviews)
 */
export async function getPublicReviews(req, res, next) {
  try {
    if (prisma && isPrismaConnected) {
      try {
        const reviews = await prisma.review.findMany({
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
        });
        return res.json({ success: true, count: reviews.length, reviews });
      } catch (err) {
        console.warn('[Public Reviews] Prisma notice:', err.message);
      }
    }

    const approved = inMemoryReviews
      .filter((r) => r.isApproved)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({ success: true, count: approved.length, reviews: approved });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/reviews (Authenticated: creates review pending admin approval)
 */
export async function submitReview(req, res, next) {
  try {
    const { rating, review, location } = req.body;
    const userId = req.user.id;
    const userName = req.user.name;

    const reviewData = {
      rating,
      review,
      name: userName,
      location: location || 'Verified Diner',
      avatar: '/assets/user-1.jpeg',
      isApproved: false, // Moderation gate
      userId,
    };

    let createdReview = null;

    if (prisma && isPrismaConnected) {
      try {
        createdReview = await prisma.review.create({ data: reviewData });
      } catch (err) {
        console.warn('[Create Review] Prisma notice:', err.message);
      }
    }

    if (!createdReview) {
      createdReview = {
        id: `review-${Date.now()}`,
        ...reviewData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      inMemoryReviews.unshift(createdReview);
    }

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your dining review has been submitted for moderation and will appear on the site once approved.',
      review: createdReview,
    });
  } catch (err) {
    next(err);
  }
}
