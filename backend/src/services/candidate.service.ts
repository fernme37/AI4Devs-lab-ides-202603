import { AppError } from '../errors/AppError';
import { CandidateRepository, CandidateWithRelations } from '../repositories/candidate.repository';
import type { CreateCandidateInput, UpdateCandidateInput } from '../validators/candidate.validator';

/**
 * Business logic for candidate CRUD; assigns `createdById` from the authenticated session user.
 */
export class CandidateService {
  constructor(private readonly candidates = new CandidateRepository()) {}

  /**
   * Lists all candidates (newest first). For larger datasets, add pagination at this layer.
   */
  list(): Promise<CandidateWithRelations[]> {
    return this.candidates.findAllDetailed();
  }

  /**
   * Fetches one candidate with nested relations, or throws if missing.
   */
  async getById(id: bigint): Promise<CandidateWithRelations> {
    const row = await this.candidates.findById(id);
    if (!row) {
      throw new AppError('Candidate not found.', 404, { code: 'NOT_FOUND' });
    }
    return row;
  }

  /**
   * Creates a candidate owned by `createdById` (typically the session user).
   */
  create(createdById: bigint, input: CreateCandidateInput) {
    return this.candidates.create({
      name: input.name,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      address: input.address,
      creator: { connect: { id: createdById } },
    });
  }

  /**
   * Applies a partial update to an existing candidate.
   */
  async update(id: bigint, input: UpdateCandidateInput) {
    await this.getById(id);
    return this.candidates.update(id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
      ...(input.email !== undefined ? { email: input.email } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.address !== undefined ? { address: input.address } : {}),
    });
  }

  /**
   * Deletes a candidate and cascaded child rows per Prisma schema.
   */
  async remove(id: bigint) {
    await this.getById(id);
    return this.candidates.delete(id);
  }
}
