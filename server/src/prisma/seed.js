import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import prisma from './client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

export const seedDishes = [
  {
    title: 'Grilled Chicken Alfredo',
    description: 'Tender grilled chicken breast served over fettuccine tossed in a rich, creamy garlic parmesan sauce.',
    price: 24.0,
    img: '/assets/dish1.png',
    category: 'Mains',
    isVeg: false,
    isSpicy: false,
    isGlutenFree: false,
    isSignature: true,
    available: true,
  },
  {
    title: 'Mushroom Risotto',
    description: 'Arborio rice slowly simmered in white wine broth with wild porcini mushrooms, finished with aged pecorino.',
    price: 22.0,
    img: '/assets/dish2.png',
    category: 'Mains',
    isVeg: true,
    isSpicy: false,
    isGlutenFree: true,
    isSignature: true,
    available: true,
  },
  {
    title: 'Caprese Salad',
    description: 'Vine-ripened heirloom tomatoes, fresh buffalo mozzarella, fragrant sweet basil, and aged Modena balsamic drizzle.',
    price: 16.0,
    img: '/assets/dish3.png',
    category: 'Starters',
    isVeg: true,
    isSpicy: false,
    isGlutenFree: true,
    isSignature: true,
    available: true,
  },
  {
    title: 'Spaghetti & Meatballs',
    description: 'Handcrafted veal and Angus beef meatballs simmered in slow-cooked San Marzano marinara over artisanal spaghetti.',
    price: 23.0,
    img: '/assets/dish4.png',
    category: 'Mains',
    isVeg: false,
    isSpicy: false,
    isGlutenFree: false,
    isSignature: true,
    available: true,
  },
  {
    title: 'Caesar Salad',
    description: 'Crisp organic romaine hearts, shaved parmigiano-reggiano, sourdough herb croutons, and house garlic anchovy emulsion.',
    price: 15.0,
    img: '/assets/dish5.png',
    category: 'Starters',
    isVeg: true,
    isSpicy: false,
    isGlutenFree: false,
    isSignature: true,
    available: true,
  },
  {
    title: 'Grilled Atlantic Salmon',
    description: 'Pan-seared sustainable salmon fillet served over lemon-herb quinoa and fire-roasted seasonal asparagus.',
    price: 29.0,
    img: '/assets/dish6.png',
    category: 'Mains',
    isVeg: false,
    isSpicy: false,
    isGlutenFree: true,
    isSignature: true,
    available: true,
  },
  {
    title: 'Grilled Ribeye Steak',
    description: 'USDA Prime 14oz ribeye charbroiled to temperature, basted with rosemary truffle butter and roasted shallots.',
    price: 39.0,
    img: '/assets/dish7.png',
    category: 'Mains',
    isVeg: false,
    isSpicy: false,
    isGlutenFree: true,
    isSignature: true,
    available: true,
  },
  {
    title: 'Seafood Linguine',
    description: 'Fresh black mussels, wild prawns, calamari, and tender scallops tossed with white wine, cherry tomatoes, and linguine.',
    price: 29.0,
    img: '/assets/dish8.png',
    category: 'Mains',
    isVeg: false,
    isSpicy: true,
    isGlutenFree: false,
    isSignature: true,
    available: true,
  },
  {
    title: 'Classic Tiramisu',
    description: 'Espresso-soaked ladyfingers layered with whipped mascarpone mousse and Valrhona cocoa dusting.',
    price: 12.0,
    img: '/assets/dish2.png',
    category: 'Desserts',
    isVeg: true,
    isSpicy: false,
    isGlutenFree: false,
    isSignature: false,
    available: true,
  },
  {
    title: 'Dark Chocolate Fondant',
    description: 'Warm molten Belgian chocolate cake served with Madagascar vanilla bean gelato and berry compote.',
    price: 14.0,
    img: '/assets/dish4.png',
    category: 'Desserts',
    isVeg: true,
    isSpicy: false,
    isGlutenFree: true,
    isSignature: false,
    available: true,
  },
  {
    title: 'Spiced Blood Orange Spritz',
    description: 'Refreshing zero-proof botanical spritz with blood orange reduction, star anise, and sparkling mineral water.',
    price: 9.0,
    img: '/assets/dish3.png',
    category: 'Drinks',
    isVeg: true,
    isSpicy: true,
    isGlutenFree: true,
    isSignature: false,
    available: true,
  },
  {
    title: 'Artisanal Espresso Martini',
    description: 'Velvety cold-brew espresso shaken with Madagascar vanilla syrup and dark roast crema.',
    price: 13.0,
    img: '/assets/dish5.png',
    category: 'Drinks',
    isVeg: true,
    isSpicy: false,
    isGlutenFree: true,
    isSignature: false,
    available: true,
  },
];

export const seedReviews = [
  {
    rating: 5,
    review: 'Every dish was fresh, flavorful, and beautifully presented. The service was outstanding, and we will definitely be back again.',
    name: 'Aarav Sharma',
    location: 'Mumbai, India',
    avatar: '/assets/user-1.jpeg',
    isApproved: true,
  },
  {
    rating: 5,
    review: 'Amazing food, quick service, and a welcoming atmosphere. Every meal exceeded our expectations from start to finish.',
    name: 'Rohan Mehta',
    location: 'Bangalore, India',
    avatar: '/assets/user-2.jpeg',
    isApproved: true,
  },
  {
    rating: 5,
    review: 'A wonderful dining experience with delicious food, friendly staff, and an atmosphere that made us feel right at home.',
    name: 'Emily Carter',
    location: 'London, UK',
    avatar: '/assets/user-3.jpeg',
    isApproved: true,
  },
  {
    rating: 5,
    review: 'The flavors were authentic, every dish was perfectly prepared, and the presentation made the experience even more enjoyable.',
    name: 'Daniel Kim',
    location: 'Seoul, South Korea',
    avatar: '/assets/user-4.jpeg',
    isApproved: true,
  },
  {
    rating: 5,
    review: "Beautiful presentation, fresh ingredients, and outstanding service. It is easily one of my favorite places to dine.",
    name: 'Sofia Martinez',
    location: 'Barcelona, Spain',
    avatar: '/assets/user-1.jpeg',
    isApproved: true,
  },
  {
    rating: 5,
    review: 'Great food, attentive staff, and a cozy ambiance. Every visit has been memorable, and I highly recommend it.',
    name: 'Daniel Wong',
    location: 'Sydney, Australia',
    avatar: '/assets/user-2.jpeg',
    isApproved: true,
  },
  {
    rating: 4,
    review: 'Exceptional wine pairing and divine ribeye steak. Perfect spot for celebrating a promotion or birthday.',
    name: 'Claire Beauchamp',
    location: 'New York, USA',
    avatar: '/assets/user-3.jpeg',
    isApproved: false, // Pending moderation example for admin!
  },
];

export const sampleBookings = [
  {
    bookingCode: 'RES-892104',
    name: 'Harrison Wells',
    phone: '+1 212 555 3821',
    email: 'harrison@example.com',
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    guests: 4,
    specialRequests: 'Window table with city view',
    status: 'CONFIRMED',
  },
  {
    bookingCode: 'RES-581932',
    name: 'Elena Rostova',
    phone: '+1 646 555 7712',
    email: 'elena@example.com',
    date: new Date().toISOString().split('T')[0],
    time: '20:00',
    guests: 2,
    specialRequests: 'Anniversary dessert with candle',
    status: 'CONFIRMED',
  },
  {
    bookingCode: 'RES-441029',
    name: 'Marcus Chen',
    phone: '+1 917 555 1928',
    email: 'marcus@example.com',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    time: '18:30',
    guests: 6,
    specialRequests: 'Quiet business dinner area',
    status: 'PENDING',
  },
  {
    bookingCode: 'RES-312984',
    name: 'Sarah Jenkins',
    phone: '+1 201 555 4912',
    email: 'sarah@example.com',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    time: '19:00',
    guests: 2,
    specialRequests: null,
    status: 'CANCELLED',
  },
];

export async function runSeed() {
  console.log('🌱 Running Restro Database Seed Script...');

  if (!prisma) {
    console.log('ℹ️  Prisma client not configured. Seed data loaded for in-memory repository.');
    return;
  }

  try {
    // 1. Seed Admin User
    const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
    await prisma.user.upsert({
      where: { email: 'admin@restro.com' },
      update: {},
      create: {
        name: 'Restro Admin',
        email: 'admin@restro.com',
        password: adminPasswordHash,
        role: 'ADMIN',
        phone: '+1 212 555 9999',
      },
    });
    console.log('✅ Admin user verified: admin@restro.com');

    // 2. Seed Demo Diner User
    const userPasswordHash = await bcrypt.hash('User@123', 10);
    await prisma.user.upsert({
      where: { email: 'eleanor@example.com' },
      update: {},
      create: {
        name: 'Eleanor Vance',
        email: 'eleanor@example.com',
        password: userPasswordHash,
        role: 'USER',
        phone: '+1 555 019 2834',
      },
    });
    console.log('✅ Demo diner user verified: eleanor@example.com');

    // 3. Seed Menu Items
    for (const dish of seedDishes) {
      const existing = await prisma.menuItem.findFirst({
        where: { title: dish.title },
      });
      if (!existing) {
        await prisma.menuItem.create({ data: dish });
      }
    }
    console.log(`✅ Seeded ${seedDishes.length} menu items.`);

    // 4. Seed Reviews
    for (const rev of seedReviews) {
      const existing = await prisma.review.findFirst({
        where: { name: rev.name, review: rev.review },
      });
      if (!existing) {
        await prisma.review.create({ data: rev });
      }
    }
    console.log(`✅ Seeded ${seedReviews.length} customer reviews.`);

    // 5. Seed Sample Bookings
    for (const b of sampleBookings) {
      const existing = await prisma.booking.findUnique({
        where: { bookingCode: b.bookingCode },
      });
      if (!existing) {
        await prisma.booking.create({ data: b });
      }
    }
    console.log(`✅ Seeded ${sampleBookings.length} sample bookings for admin dashboard.`);

    console.log('🎉 Seeding completed successfully!');
  } catch (err) {
    console.warn('⚠️  Database connection unavailable during seed, skipping live DB writes:', err.message);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  runSeed().catch(console.error);
}
