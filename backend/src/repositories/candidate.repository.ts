import { Prisma, Candidate } from '@prisma/client';
import { prisma } from '../lib/prisma';

const candidateInclude = {
  education: true,
  workExperience: true,
  documents: {
    select: {
      id: true,
      candidateId: true,
      fileName: true,
      createdById: true,
    },
  },
} satisfies Prisma.CandidateInclude;

export type CandidateWithRelations = Prisma.CandidateGetPayload<{ include: typeof candidateInclude }>;

/**
 * Persistence layer for {@link Candidate} and default relation shapes for API responses.
 */
export class CandidateRepository {
  constructor(private readonly db = prisma) {}

  findAllDetailed(): Promise<CandidateWithRelations[]> {
    return this.db.candidate.findMany({
      orderBy: { id: 'desc' },
      include: candidateInclude,
    });
  }

  findMany(args?: Prisma.CandidateFindManyArgs): Promise<Candidate[]> {
    return this.db.candidate.findMany(args);
  }

  findById(id: bigint): Promise<CandidateWithRelations | null> {
    return this.db.candidate.findUnique({
      where: { id },
      include: candidateInclude,
    });
  }

  create(data: Prisma.CandidateCreateInput): Promise<Candidate> {
    return this.db.candidate.create({ data });
  }

  update(id: bigint, data: Prisma.CandidateUpdateInput): Promise<Candidate> {
    return this.db.candidate.update({ where: { id }, data });
  }

  delete(id: bigint): Promise<Candidate> {
    return this.db.candidate.delete({ where: { id } });
  }
}
