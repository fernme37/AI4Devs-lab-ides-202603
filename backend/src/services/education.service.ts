import { AppError } from '../errors/AppError';
import { CandidateRepository } from '../repositories/candidate.repository';
import { EducationRepository } from '../repositories/education.repository';
import type { CreateEducationInput, UpdateEducationInput } from '../validators/education.validator';

/**
 * Business logic for education records scoped to a candidate.
 */
export class EducationService {
  constructor(
    private readonly education = new EducationRepository(),
    private readonly candidates = new CandidateRepository(),
  ) {}

  private async assertCandidateExists(candidateId: bigint): Promise<void> {
    const c = await this.candidates.findById(candidateId);
    if (!c) {
      throw new AppError('Candidate not found.', 404, { code: 'NOT_FOUND' });
    }
  }

  private async getOwnedOrThrow(candidateId: bigint, educationId: bigint) {
    const row = await this.education.findById(educationId);
    if (!row || row.candidateId !== candidateId) {
      throw new AppError('Education record not found.', 404, { code: 'NOT_FOUND' });
    }
    return row;
  }

  async listByCandidate(candidateId: bigint) {
    await this.assertCandidateExists(candidateId);
    return this.education.findByCandidateId(candidateId);
  }

  async create(candidateId: bigint, input: CreateEducationInput) {
    await this.assertCandidateExists(candidateId);
    return this.education.create({
      educationDescription: input.educationDescription,
      candidate: { connect: { id: candidateId } },
    });
  }

  async update(candidateId: bigint, educationId: bigint, input: UpdateEducationInput) {
    await this.getOwnedOrThrow(candidateId, educationId);
    return this.education.update(educationId, {
      educationDescription: input.educationDescription,
    });
  }

  async remove(candidateId: bigint, educationId: bigint) {
    await this.getOwnedOrThrow(candidateId, educationId);
    return this.education.delete(educationId);
  }
}
