import { Prisma, User } from '@prisma/client';
import { prisma } from '../lib/prisma';

/**
 * Persistence layer for {@link User} records (credentials and profile).
 */
export class UserRepository {
  constructor(private readonly db = prisma) {}

  findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { email } });
  }

  findById(id: bigint): Promise<User | null> {
    return this.db.user.findUnique({ where: { id } });
  }

  create(data: Prisma.UserCreateInput): Promise<User> {
    return this.db.user.create({ data });
  }
}
