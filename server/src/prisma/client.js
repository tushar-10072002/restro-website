import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

let prisma = null;
export let isPrismaConnected = false;

if (process.env.DATABASE_URL) {
  try {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  } catch (err) {
    console.warn('[Prisma] Initialization notice:', err.message);
    prisma = null;
  }
}

/**
 * Verify database connectivity on startup
 */
export async function testDbConnection() {
  if (!prisma) {
    isPrismaConnected = false;
    return false;
  }
  try {
    // Quick probe query with 1.5s timeout
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout')), 1500)),
    ]);
    isPrismaConnected = true;
    console.log('✅ PostgreSQL connection verified via Prisma');
    return true;
  } catch (err) {
    isPrismaConnected = false;
    console.log('ℹ️  PostgreSQL note: Could not reach configured DB URL directly.');
    console.log('   (Using in-memory repository fallback. Set DATABASE_URL in server/.env with your Neon/Supabase DB when ready).');
    return false;
  }
}

export default prisma;
