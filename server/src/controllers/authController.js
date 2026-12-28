import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma, { isPrismaConnected } from '../prisma/client.js';
import { generateToken, setTokenCookie, clearTokenCookie } from '../utils/token.js';

// In-memory fallback user repository
const inMemoryUsers = [];

// Seed a default admin and default demo user for instant testing
async function initSeedUsers() {
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const demoUserPasswordHash = await bcrypt.hash('User@123', 10);

  inMemoryUsers.push({
    id: 'user-admin-default',
    name: 'Restro Admin',
    email: 'admin@restro.com',
    password: adminPasswordHash,
    role: 'ADMIN',
    phone: '+1 212 555 9999',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  inMemoryUsers.push({
    id: 'user-demo-default',
    name: 'Eleanor Vance',
    email: 'eleanor@example.com',
    password: demoUserPasswordHash,
    role: 'USER',
    phone: '+1 555 019 2834',
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}
initSeedUsers();

// Zod Schemas
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(1, 'Password is required'),
});

/**
 * Helper to find user by email
 */
async function findUserByEmail(email) {
  const normalizedEmail = email.toLowerCase().trim();
  if (prisma && isPrismaConnected) {
    try {
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (user) return user;
    } catch (err) {
      console.warn('[DB User Fallback] Prisma lookup notice:', err.message);
    }
  }

  return inMemoryUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
}

/**
 * Helper to find user by ID
 */
async function findUserById(id) {
  if (prisma && isPrismaConnected) {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
      });
      if (user) return user;
    } catch (err) {
      console.warn('[DB User Fallback] Prisma findById notice:', err.message);
    }
  }

  return inMemoryUsers.find((u) => u.id === id);
}

/**
 * POST /api/auth/register
 */
export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    let newUser = null;

    if (prisma) {
      try {
        newUser = await prisma.user.create({
          data: {
            name,
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone || null,
            role: 'USER',
          },
        });
      } catch (err) {
        console.warn('[DB User Fallback] Prisma create user failed, using memory store:', err.message);
      }
    }

    if (!newUser) {
      newUser = {
        id: `user-${Date.now()}`,
        name,
        email: normalizedEmail,
        password: hashedPassword,
        phone: phone || null,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      inMemoryUsers.push(newUser);
    }

    // Generate JWT & set httpOnly cookie
    const token = generateToken(newUser);
    setTokenCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to Restro.',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
      },
      token,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user);
    setTokenCookie(res, token);

    return res.json({
      success: true,
      message: 'Signed in successfully!',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
      token,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
export function logout(req, res) {
  clearTokenCookie(res);
  return res.json({
    success: true,
    message: 'Signed out successfully.',
  });
}

/**
 * GET /api/auth/me
 */
export async function getMe(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
    });
  } catch (err) {
    next(err);
  }
}
