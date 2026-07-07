import { PrismaClient } from "@prisma/client";

// Singleton do Prisma Client para reaproveitar a conexão com o banco
export const prisma = new PrismaClient();
