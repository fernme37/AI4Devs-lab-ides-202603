import { Prisma, Education } from '@prisma/client';
import { prisma } from '../lib/prisma';

/**
 * Persistence layer for {@link Education} rows linked to a candidate.
 */
export class EducationRepository {
  constructor(private readonly db = prisma) {}

  findByCandidateId(candidateId: bigint): Promise<Education[]> {
    return this.db.education.findMany({
      where: { candidateId },
      orderBy: { id: 'asc' },
    });
  }

  findById(id: bigint): Promise<Education | null> {
    return this.db.education.findUnique({ where: { id } });
  }

  create(data: Prisma.EducationCreateInput): Promise<Education> {
    return this.db.education.create({ data });
  }

  update(id: bigint, data: Prisma.EducationUpdateInput): Promise<Education> {
    return this.db.education.update({ where: { id }, data });
  }

  delete(id: bigint): Promise<Education> {
    return this.db.education.delete({ where: { id } });
  }
}
