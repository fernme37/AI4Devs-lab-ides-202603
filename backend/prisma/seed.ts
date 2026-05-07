import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const DEFAULT_USER_EMAIL = 'user@correo.com';
const DEFAULT_USER_NAME = 'Usuario Default';
const DEFAULT_USER_PASSWORD = '123456';
const SALT_ROUNDS = 10;

/**
 * Seeds the default user required for local ATS access.
 *
 * The password is hashed with the same bcrypt strategy used by AuthService.
 * The upsert keeps the script idempotent across repeated `prisma db seed` runs.
 */
async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(DEFAULT_USER_PASSWORD, SALT_ROUNDS);

  await prisma.user.upsert({
    where: { email: DEFAULT_USER_EMAIL },
    update: {
      name: DEFAULT_USER_NAME,
      passwordHash,
    },
    create: {
      email: DEFAULT_USER_EMAIL,
      name: DEFAULT_USER_NAME,
      passwordHash,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('Failed to seed default user:', error);
    await prisma.$disconnect();
    process.exit(1);
  });
