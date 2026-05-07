import { AppError } from '../errors/AppError';
import { CandidateRepository } from '../repositories/candidate.repository';
import { WorkExperienceRepository } from '../repositories/workExperience.repository';
import type { CreateWorkExperienceInput, UpdateWorkExperienceInput } from '../validators/workExperience.validator';

/** Parses `YYYY-MM-DD` into a UTC noon `Date` suitable for `@db.Date` columns. */
function dateOnlyToUtcDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0, 0));
}

/**
 * Business logic for work experience rows scoped to a candidate.
 */
export class WorkExperienceService {
  constructor(
    private readonly work = new WorkExperienceRepository(),
    private readonly candidates = new CandidateRepository(),
  ) {}

  private async assertCandidateExists(candidateId: bigint): Promise<void> {
    const c = await this.candidates.findById(candidateId);
    if (!c) {
      throw new AppError('Candidate not found.', 404, { code: 'NOT_FOUND' });
    }
  }

  private async getOwnedOrThrow(candidateId: bigint, workId: bigint) {
    const row = await this.work.findById(workId);
    if (!row || row.candidateId !== candidateId) {
      throw new AppError('Work experience record not found.', 404, { code: 'NOT_FOUND' });
    }
    return row;
  }

  async listByCandidate(candidateId: bigint) {
    await this.assertCandidateExists(candidateId);
    return this.work.findByCandidateId(candidateId);
  }

  async create(candidateId: bigint, input: CreateWorkExperienceInput) {
    await this.assertCandidateExists(candidateId);
    return this.work.create({
      company: input.company,
      jobTitle: input.jobTitle,
      startDate: dateOnlyToUtcDate(input.startDate),
      endDate: input.endDate ? dateOnlyToUtcDate(input.endDate) : null,
      description: input.description ?? null,
      candidate: { connect: { id: candidateId } },
    });
  }

  async update(candidateId: bigint, workId: bigint, input: UpdateWorkExperienceInput) {
    await this.getOwnedOrThrow(candidateId, workId);
    return this.work.update(workId, {
      company: input.company,
      jobTitle: input.jobTitle,
      startDate: dateOnlyToUtcDate(input.startDate),
      endDate: input.endDate ? dateOnlyToUtcDate(input.endDate) : null,
      description: input.description ?? null,
    });
  }

  async remove(candidateId: bigint, workId: bigint) {
    await this.getOwnedOrThrow(candidateId, workId);
    return this.work.delete(workId);
  }
}
