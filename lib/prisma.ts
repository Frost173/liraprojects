import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

function crearPool(): Pool {
  const rawUrl = process.env.DATABASE_URL;

  if (!rawUrl) {
    return new Pool();
  }

  const esLocal =
    rawUrl.includes("localhost") || rawUrl.includes("127.0.0.1");

  // Eliminamos sslmode de la URL para evitar conflictos con la opción ssl de pg
  // cuando se conecta al pooler de Supabase.
  let connectionString = rawUrl;
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete("sslmode");
    connectionString = parsed.toString();
  } catch {
    connectionString = rawUrl;
  }

  return new Pool({
    connectionString,
    max: 5,
    ...(esLocal ? {} : { ssl: { rejectUnauthorized: false } }),
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg(crearPool()),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
