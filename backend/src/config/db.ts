import { PrismaClient } from '@prisma/client';

// Standard singleton pattern for Prisma Client
const prisma = new PrismaClient();

export default prisma;
