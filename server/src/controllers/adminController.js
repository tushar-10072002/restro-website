import { z } from 'zod';
import prisma, { isPrismaConnected } from '../prisma/client.js';
import { inMemoryBookings } from './bookingController.js';
import { seedDishes, seedReviews, sampleBookings } from '../prisma/seed.js';

// In-memory fallback stores for Menu and Reviews
export const inMemoryMenuItems = seedDishes.map((dish, i) => ({
  id: `menu-${i + 1}`,
  ...dish,
  createdAt: new Date(),
  updatedAt: new Date(),
}));

export const inMemoryReviews = seedReviews.map((rev, i) => ({
  id: `review-${i + 1}`,
  ...rev,
  createdAt: new Date(),
  updatedAt: new Date(),
}));

// Preload sample bookings into inMemoryBookings if empty
if (inMemoryBookings.length === 0) {
  sampleBookings.forEach((b, i) => {
    inMemoryBookings.push({
      id: `sample-booking-${i + 1}`,
      ...b,
      userId: null,
      createdAt: new Date(Date.now() - i * 3600000 * 6),
      updatedAt: new Date(),
    });
  });
}

// Zod Validation Schemas
export const menuItemSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive('Price must be greater than zero'),
  img: z.string().min(1, 'Image URL or path is required'),
  category: z.string().min(1, 'Category is required'),
  isVeg: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isSignature: z.boolean().default(false),
  available: z.boolean().default(true),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['CONFIRMED', 'PENDING', 'CANCELLED']),
});

/**
 * GET /api/admin/stats
 */
export async function getAdminStats(req, res, next) {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    let allBookings = [];
    let allReviews = [];
    let allDishes = [];

    if (prisma && isPrismaConnected) {
      try {
        allBookings = await prisma.booking.findMany();
        allReviews = await prisma.review.findMany();
        allDishes = await prisma.menuItem.findMany();
      } catch (err) {
        console.warn('[Admin Stats] Prisma notice:', err.message);
      }
    }

    if (allBookings.length === 0) allBookings = inMemoryBookings;
    if (allReviews.length === 0) allReviews = inMemoryReviews;
    if (allDishes.length === 0) allDishes = inMemoryMenuItems;

    const totalBookings = allBookings.length;
    const todayBookings = allBookings.filter((b) => b.date === todayStr && b.status !== 'CANCELLED').length;
    const confirmedBookings = allBookings.filter((b) => b.status === 'CONFIRMED').length;
    const pendingReviews = allReviews.filter((r) => !r.isApproved).length;

    // Estimated revenue based on average spend of $38/guest on confirmed tables
    const totalGuests = allBookings
      .filter((b) => b.status === 'CONFIRMED')
      .reduce((sum, b) => sum + (Number(b.guests) || 2), 0);
    const estimatedRevenue = totalGuests * 38;

    // Generate last 7 days bookings data for chart
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

      const dayBookings = allBookings.filter((b) => b.date === dateStr).length;
      last7Days.push({
        date: dateStr,
        day: dayName,
        bookings: dayBookings,
      });
    }

    return res.json({
      success: true,
      stats: {
        totalBookings,
        todayBookings,
        confirmedBookings,
        totalMenuItems: allDishes.length,
        pendingReviews,
        estimatedRevenue,
      },
      chartData: last7Days,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/bookings
 */
export async function getAdminBookings(req, res, next) {
  try {
    const { date, status, search } = req.query;

    let bookings = [];

    if (prisma && isPrismaConnected) {
      try {
        const whereClause = {};
        if (date) whereClause.date = date;
        if (status && status !== 'ALL') whereClause.status = status;

        if (search) {
          whereClause.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { bookingCode: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search } },
          ];
        }

        bookings = await prisma.booking.findMany({
          where: whereClause,
          orderBy: [{ date: 'desc' }, { time: 'asc' }],
        });
        return res.json({ success: true, count: bookings.length, bookings });
      } catch (err) {
        console.warn('[Admin Bookings] Prisma notice:', err.message);
      }
    }

    bookings = [...inMemoryBookings];
    if (date) bookings = bookings.filter((b) => b.date === date);
    if (status && status !== 'ALL') bookings = bookings.filter((b) => b.status === status);
    if (search) {
      const q = search.toLowerCase();
      bookings = bookings.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q) ||
          b.bookingCode.toLowerCase().includes(q) ||
          b.phone.includes(q)
      );
    }

    bookings.sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/admin/bookings/:id/status
 */
export async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (prisma && isPrismaConnected) {
      try {
        const updated = await prisma.booking.update({
          where: { id },
          data: { status },
        });
        return res.json({ success: true, message: `Booking status changed to ${status}`, booking: updated });
      } catch (err) {
        console.warn('[Admin Booking Status] Prisma notice:', err.message);
      }
    }

    const booking = inMemoryBookings.find((b) => b.id === id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    booking.status = status;
    booking.updatedAt = new Date();

    return res.json({ success: true, message: `Booking status changed to ${status}`, booking });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/admin/bookings/:id
 */
export async function deleteBooking(req, res, next) {
  try {
    const { id } = req.params;

    if (prisma && isPrismaConnected) {
      try {
        await prisma.booking.delete({ where: { id } });
        return res.json({ success: true, message: 'Booking deleted successfully.' });
      } catch (err) {
        console.warn('[Admin Delete Booking] Prisma notice:', err.message);
      }
    }

    const index = inMemoryBookings.findIndex((b) => b.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    inMemoryBookings.splice(index, 1);
    return res.json({ success: true, message: 'Booking deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/menu
 */
export async function getAdminMenu(req, res, next) {
  try {
    if (prisma && isPrismaConnected) {
      try {
        const dishes = await prisma.menuItem.findMany({
          orderBy: { createdAt: 'desc' },
        });
        return res.json({ success: true, count: dishes.length, dishes });
      } catch (err) {
        console.warn('[Admin Menu] Prisma notice:', err.message);
      }
    }

    return res.json({ success: true, count: inMemoryMenuItems.length, dishes: inMemoryMenuItems });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/menu (Create dish)
 */
export async function createMenuItem(req, res, next) {
  try {
    const dishData = req.body;

    if (prisma && isPrismaConnected) {
      try {
        const created = await prisma.menuItem.create({ data: dishData });
        return res.status(201).json({ success: true, message: 'Menu item created!', dish: created });
      } catch (err) {
        console.warn('[Admin Create Dish] Prisma notice:', err.message);
      }
    }

    const newDish = {
      id: `menu-${Date.now()}`,
      ...dishData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    inMemoryMenuItems.unshift(newDish);

    return res.status(201).json({ success: true, message: 'Menu item created!', dish: newDish });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/admin/menu/:id (Update dish)
 */
export async function updateMenuItem(req, res, next) {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (prisma && isPrismaConnected) {
      try {
        const updated = await prisma.menuItem.update({
          where: { id },
          data: updateData,
        });
        return res.json({ success: true, message: 'Menu item updated!', dish: updated });
      } catch (err) {
        console.warn('[Admin Update Dish] Prisma notice:', err.message);
      }
    }

    const dishIndex = inMemoryMenuItems.findIndex((d) => d.id === id);
    if (dishIndex === -1) {
      return res.status(404).json({ success: false, message: 'Menu item not found.' });
    }

    inMemoryMenuItems[dishIndex] = {
      ...inMemoryMenuItems[dishIndex],
      ...updateData,
      updatedAt: new Date(),
    };

    return res.json({
      success: true,
      message: 'Menu item updated!',
      dish: inMemoryMenuItems[dishIndex],
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/admin/menu/:id (Delete dish)
 */
export async function deleteMenuItem(req, res, next) {
  try {
    const { id } = req.params;

    if (prisma && isPrismaConnected) {
      try {
        await prisma.menuItem.delete({ where: { id } });
        return res.json({ success: true, message: 'Menu item removed.' });
      } catch (err) {
        console.warn('[Admin Delete Dish] Prisma notice:', err.message);
      }
    }

    const dishIndex = inMemoryMenuItems.findIndex((d) => d.id === id);
    if (dishIndex === -1) {
      return res.status(404).json({ success: false, message: 'Menu item not found.' });
    }

    inMemoryMenuItems.splice(dishIndex, 1);
    return res.json({ success: true, message: 'Menu item removed.' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/reviews
 */
export async function getAdminReviews(req, res, next) {
  try {
    if (prisma && isPrismaConnected) {
      try {
        const reviews = await prisma.review.findMany({
          orderBy: { createdAt: 'desc' },
        });
        return res.json({ success: true, count: reviews.length, reviews });
      } catch (err) {
        console.warn('[Admin Reviews] Prisma notice:', err.message);
      }
    }

    return res.json({ success: true, count: inMemoryReviews.length, reviews: inMemoryReviews });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/admin/reviews/:id/approve
 */
export async function approveReview(req, res, next) {
  try {
    const { id } = req.params;

    if (prisma && isPrismaConnected) {
      try {
        const updated = await prisma.review.update({
          where: { id },
          data: { isApproved: true },
        });
        return res.json({ success: true, message: 'Review approved for public display.', review: updated });
      } catch (err) {
        console.warn('[Admin Approve Review] Prisma notice:', err.message);
      }
    }

    const rev = inMemoryReviews.find((r) => r.id === id);
    if (!rev) return res.status(404).json({ success: false, message: 'Review not found.' });

    rev.isApproved = true;
    rev.updatedAt = new Date();

    return res.json({ success: true, message: 'Review approved for public display.', review: rev });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/admin/reviews/:id/reject
 */
export async function rejectReview(req, res, next) {
  try {
    const { id } = req.params;

    if (prisma && isPrismaConnected) {
      try {
        const updated = await prisma.review.update({
          where: { id },
          data: { isApproved: false },
        });
        return res.json({ success: true, message: 'Review hidden from public.', review: updated });
      } catch (err) {
        console.warn('[Admin Reject Review] Prisma notice:', err.message);
      }
    }

    const rev = inMemoryReviews.find((r) => r.id === id);
    if (!rev) return res.status(404).json({ success: false, message: 'Review not found.' });

    rev.isApproved = false;
    rev.updatedAt = new Date();

    return res.json({ success: true, message: 'Review hidden from public.', review: rev });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/admin/reviews/:id
 */
export async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;

    if (prisma && isPrismaConnected) {
      try {
        await prisma.review.delete({ where: { id } });
        return res.json({ success: true, message: 'Review deleted.' });
      } catch (err) {
        console.warn('[Admin Delete Review] Prisma notice:', err.message);
      }
    }

    const index = inMemoryReviews.findIndex((r) => r.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Review not found.' });

    inMemoryReviews.splice(index, 1);
    return res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
}
