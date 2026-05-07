import { Prisma, WorkExperience } from '@prisma/client';
import { prisma } from '../lib/prisma';

/**
 * Persistence layer for {@link WorkExperience} rows linked to a candidate.
 */
export class WorkExperienceRepository {
  constructor(private readonly db = prisma) {}

  findByCandidateId(candidateId: bigint): Promise<WorkExperience[]> {
    return this.db.workExperience.findMany({
      where: { candidateId },
      orderBy: { startDate: 'desc' },
    });
  }

  findById(id: bigint): Promise<WorkExperience | null> {
    return this.db.workExperience.findUnique({ where: { id } });
  }

  create(data: Prisma.WorkExperienceCreateInput): Promise<WorkExperience> {
    return this.db.workExperience.create({ data });
  }

  update(id: bigint, data: Prisma.WorkExperienceUpdateInput): Promise<WorkExperience> {
    return this.db.workExperience.update({ where: { id }, data });
  }

  delete(id: bigint): Promise<WorkExperience> {
    return this.db.workExperience.delete({ where: { id } });
  }
}
