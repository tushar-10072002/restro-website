import { z } from 'zod';
import prisma, { isPrismaConnected } from '../prisma/client.js';
import { sendBookingConfirmationEmail } from '../utils/mailer.js';

// Standard operational dining time slots
export const STANDARD_TIME_SLOTS = [
  '12:00',
  '13:00',
  '14:00',
  '17:30',
  '18:30',
  '19:00',
  '20:00',
  '21:00',
];

// In-memory fallback storage if PostgreSQL is not currently reachable
export const inMemoryBookings = [];

// Zod Validation Schema for Booking Creation
export const createBookingSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^[0-9+\s\-()]{7,15}$/, 'Invalid phone number format'),
  email: z.string().email('Invalid email address'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD'),
  time: z.string().min(3, 'Time is required'),
  guests: z.coerce.number().int().min(1, 'At least 1 guest required').max(20, 'Maximum party size is 20 online'),
  specialRequests: z.string().max(500, 'Special requests cannot exceed 500 characters').optional().nullable(),
  userId: z.string().optional().nullable(),
});

// Zod Schema for Rescheduling
export const rescheduleBookingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD'),
  time: z.string().min(3, 'Time is required'),
});

// Zod Schema for Availability Query
export const availabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD'),
});

const getMaxCapacity = () => {
  return parseInt(process.env.MAX_TABLES_PER_SLOT || '5', 10);
};

const generateBookingCode = () => {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `RES-${randomNum}`;
};

/**
 * Check how many confirmed/pending bookings exist for a date & time
 */
async function countBookingsForSlot(date, time, excludeBookingId = null) {
  if (prisma && isPrismaConnected) {
    try {
      const whereClause = {
        date,
        time,
        status: { in: ['CONFIRMED', 'PENDING'] },
      };
      if (excludeBookingId) {
        whereClause.id = { not: excludeBookingId };
      }
      const count = await prisma.booking.count({ where: whereClause });
      return count;
    } catch (err) {
      console.warn('[DB Fallback] Slot count query notice:', err.message);
    }
  }

  // Fallback to in-memory store
  return inMemoryBookings.filter(
    (b) =>
      b.date === date &&
      b.time === time &&
      (b.status === 'CONFIRMED' || b.status === 'PENDING') &&
      (!excludeBookingId || b.id !== excludeBookingId)
  ).length;
}

/**
 * GET /api/bookings/availability?date=YYYY-MM-DD
 */
export async function getAvailability(req, res, next) {
  try {
    const { date } = req.query;
    const maxCapacity = getMaxCapacity();

    // Check if day is Friday (restaurant closed on Fridays per data.jsx)
    const selectedDate = new Date(`${date}T00:00:00Z`);
    const dayOfWeek = selectedDate.getUTCDay(); // 5 is Friday

    if (dayOfWeek === 5) {
      return res.json({
        success: true,
        date,
        isClosed: true,
        message: 'The restaurant is closed on Fridays.',
        availableSlots: [],
        slots: STANDARD_TIME_SLOTS.map((slot) => ({
          time: slot,
          available: false,
          remainingTables: 0,
          reason: 'Closed on Friday',
        })),
      });
    }

    // Query booking counts for all slots
    const slotDetails = await Promise.all(
      STANDARD_TIME_SLOTS.map(async (time) => {
        const bookedCount = await countBookingsForSlot(date, time);
        const remaining = Math.max(0, maxCapacity - bookedCount);
        return {
          time,
          available: remaining > 0,
          remainingTables: remaining,
          totalCapacity: maxCapacity,
        };
      })
    );

    const availableSlots = slotDetails.filter((s) => s.available).map((s) => s.time);

    return res.json({
      success: true,
      date,
      isClosed: false,
      maxTablesPerSlot: maxCapacity,
      availableSlots,
      slots: slotDetails,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/bookings
 */
export async function createBooking(req, res, next) {
  try {
    const { name, phone, email, date, time, guests, specialRequests } = req.body;
    const userId = req.user?.id || req.body.userId || null;
    const maxCapacity = getMaxCapacity();

    // Verify day is not Friday
    const selectedDate = new Date(`${date}T00:00:00Z`);
    if (selectedDate.getUTCDay() === 5) {
      return res.status(400).json({
        success: false,
        message: 'Sorry, Restro is closed on Fridays. Please pick another date.',
      });
    }

    // Check availability to prevent double-booking / overbooking
    const currentBookings = await countBookingsForSlot(date, time);
    if (currentBookings >= maxCapacity) {
      return res.status(409).json({
        success: false,
        message: `Sorry, time slot ${time} on ${date} is fully booked. Please choose another time.`,
      });
    }

    const bookingCode = generateBookingCode();
    let createdBooking = null;

    if (prisma && isPrismaConnected) {
      try {
        createdBooking = await prisma.booking.create({
          data: {
            bookingCode,
            name,
            phone,
            email,
            date,
            time,
            guests,
            specialRequests: specialRequests || null,
            status: 'CONFIRMED',
            userId,
          },
        });
      } catch (err) {
        console.warn('[DB Fallback] Failed saving to Prisma, saving in-memory:', err.message);
      }
    }

    if (!createdBooking) {
      createdBooking = {
        id: `mock-${Date.now()}`,
        bookingCode,
        name,
        phone,
        email,
        date,
        time,
        guests,
        specialRequests: specialRequests || null,
        status: 'CONFIRMED',
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      inMemoryBookings.push(createdBooking);
    }

    // Send confirmation email asynchronously
    sendBookingConfirmationEmail(createdBooking).catch((err) => {
      console.error('[Mailer Async Warning]', err.message);
    });

    return res.status(201).json({
      success: true,
      message: 'Table reservation confirmed successfully!',
      booking: createdBooking,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/bookings/my-bookings (Authenticated User's Own Bookings)
 */
export async function getMyBookings(req, res, next) {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email.toLowerCase();

    if (prisma && isPrismaConnected) {
      try {
        const bookings = await prisma.booking.findMany({
          where: {
            OR: [
              { userId: userId },
              { email: { equals: userEmail, mode: 'insensitive' } },
            ],
          },
          orderBy: [{ date: 'desc' }, { time: 'desc' }],
        });
        return res.json({ success: true, bookings });
      } catch (err) {
        console.warn('[DB Fallback] Prisma getMyBookings notice:', err.message);
      }
    }

    const userBookings = inMemoryBookings
      .filter((b) => b.userId === userId || b.email.toLowerCase() === userEmail)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.json({ success: true, bookings: userBookings });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/bookings/:id/cancel (Cancel a booking)
 */
export async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userEmail = req.user.email.toLowerCase();

    let targetBooking = null;

    if (prisma && isPrismaConnected) {
      try {
        targetBooking = await prisma.booking.findUnique({ where: { id } });
        if (targetBooking) {
          // Authorization check: owner or admin
          if (
            userRole !== 'ADMIN' &&
            targetBooking.userId !== userId &&
            targetBooking.email.toLowerCase() !== userEmail
          ) {
            return res.status(403).json({
              success: false,
              message: 'You are not authorized to cancel this booking.',
            });
          }

          const updated = await prisma.booking.update({
            where: { id },
            data: { status: 'CANCELLED' },
          });

          return res.json({
            success: true,
            message: 'Reservation cancelled successfully.',
            booking: updated,
          });
        }
      } catch (err) {
        console.warn('[DB Fallback] Prisma cancel notice:', err.message);
      }
    }

    // In-memory fallback
    const bookingIndex = inMemoryBookings.findIndex((b) => b.id === id);
    if (bookingIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Booking record not found.',
      });
    }

    targetBooking = inMemoryBookings[bookingIndex];
    if (
      userRole !== 'ADMIN' &&
      targetBooking.userId !== userId &&
      targetBooking.email.toLowerCase() !== userEmail
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking.',
      });
    }

    targetBooking.status = 'CANCELLED';
    targetBooking.updatedAt = new Date();

    return res.json({
      success: true,
      message: 'Reservation cancelled successfully.',
      booking: targetBooking,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/bookings/:id/reschedule (Reschedule date and time)
 */
export async function rescheduleBooking(req, res, next) {
  try {
    const { id } = req.params;
    const { date, time } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userEmail = req.user.email.toLowerCase();
    const maxCapacity = getMaxCapacity();

    // Verify not Friday
    const selectedDate = new Date(`${date}T00:00:00Z`);
    if (selectedDate.getUTCDay() === 5) {
      return res.status(400).json({
        success: false,
        message: 'Sorry, Restro is closed on Fridays.',
      });
    }

    // Check slot availability (excluding this booking itself)
    const currentBookings = await countBookingsForSlot(date, time, id);
    if (currentBookings >= maxCapacity) {
      return res.status(409).json({
        success: false,
        message: `Time slot ${time} on ${date} is already fully booked.`,
      });
    }

    let targetBooking = null;

    if (prisma && isPrismaConnected) {
      try {
        targetBooking = await prisma.booking.findUnique({ where: { id } });
        if (targetBooking) {
          if (
            userRole !== 'ADMIN' &&
            targetBooking.userId !== userId &&
            targetBooking.email.toLowerCase() !== userEmail
          ) {
            return res.status(403).json({
              success: false,
              message: 'Not authorized to reschedule this reservation.',
            });
          }

          const updated = await prisma.booking.update({
            where: { id },
            data: {
              date,
              time,
              status: 'CONFIRMED',
            },
          });

          return res.json({
            success: true,
            message: 'Reservation rescheduled successfully!',
            booking: updated,
          });
        }
      } catch (err) {
        console.warn('[DB Fallback] Prisma reschedule notice:', err.message);
      }
    }

    const bookingIndex = inMemoryBookings.findIndex((b) => b.id === id);
    if (bookingIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    targetBooking = inMemoryBookings[bookingIndex];
    if (
      userRole !== 'ADMIN' &&
      targetBooking.userId !== userId &&
      targetBooking.email.toLowerCase() !== userEmail
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reschedule this reservation.',
      });
    }

    targetBooking.date = date;
    targetBooking.time = time;
    targetBooking.status = 'CONFIRMED';
    targetBooking.updatedAt = new Date();

    return res.json({
      success: true,
      message: 'Reservation rescheduled successfully!',
      booking: targetBooking,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/bookings (Internal / User Bookings Helper)
 */
export async function getBookings(req, res, next) {
  try {
    const { userId, date, status } = req.query;

    if (prisma && isPrismaConnected) {
      try {
        const whereClause = {};
        if (userId) whereClause.userId = userId;
        if (date) whereClause.date = date;
        if (status) whereClause.status = status;

        const bookings = await prisma.booking.findMany({
          where: whereClause,
          orderBy: { createdAt: 'desc' },
        });
        return res.json({ success: true, count: bookings.length, bookings });
      } catch (err) {
        console.warn('[DB Fallback] Prisma findMany notice:', err.message);
      }
    }

    let filtered = [...inMemoryBookings];
    if (userId) filtered = filtered.filter((b) => b.userId === userId);
    if (date) filtered = filtered.filter((b) => b.date === date);
    if (status) filtered = filtered.filter((b) => b.status === status);

    return res.json({
      success: true,
      count: filtered.length,
      bookings: filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    });
  } catch (err) {
    next(err);
  }
}
