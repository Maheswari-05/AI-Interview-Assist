import { config } from 'dotenv';
config({ override: true }); // Force override any cached env vars

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

/**
 * Prisma Client Singleton for Supabase PostgreSQL with Driver Adapter (v7)
 * 
 * This ensures only one Prisma Client instance exists across the application,
 * preventing connection pool exhaustion and improving performance.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Create a pg Pool for the adapter
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// Create the Prisma adapter
const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Graceful shutdown handler
 */
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

/**
 * Example Usage:
 * 
 * import { prisma } from './services/prismaClient';
 * 
 * // Get user
 * const user = await prisma.user.findUnique({
 *   where: { id: 'usr_123' }
 * });
 * 
 * // Create interview session
 * const session = await prisma.interviewSession.create({
 *   data: {
 *     userId: 'usr_123',
 *     jobRole: 'Frontend Developer',
 *     experienceLevel: '2 Years',
 *     difficulty: 'Medium',
 *     interviewType: 'Technical',
 *     durationMinutes: 20
 *   }
 * });
 * 
 * // Query with relations
 * const userWithSessions = await prisma.user.findUnique({
 *   where: { id: 'usr_123' },
 *   include: {
 *     sessions: true,
 *     resumes: true,
 *     settings: true
 *   }
 * });
 */
