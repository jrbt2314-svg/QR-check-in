import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient | null };

const prismaClientOptions = process.env.DATABASE_URL
  ? {
      adapter: new PrismaPg(process.env.DATABASE_URL),
    }
  : undefined;

export const prisma =
  globalForPrisma.prisma ??
  (process.env.DATABASE_URL ? new PrismaClient(prismaClientOptions) : null);

if (process.env.NODE_ENV !== "production" && prisma) {
  globalForPrisma.prisma = prisma;
}
