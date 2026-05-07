import { AppError } from '../errors/AppError';
import { CandidateRepository } from '../repositories/candidate.repository';
import { DocumentRepository } from '../repositories/document.repository';
import type { CreateDocumentInput } from '../validators/document.validator';

export type DocumentDetailResponse = {
  id: bigint;
  candidateId: bigint;
  fileName: string;
  createdById: bigint;
  fileBase64: string;
};

/**
 * Business logic for candidate documents; binary content is stored as BYTEA and exposed as base64 in JSON APIs.
 */
export class DocumentService {
  constructor(
    private readonly documents = new DocumentRepository(),
    private readonly candidates = new CandidateRepository(),
  ) {}

  private async assertCandidateExists(candidateId: bigint): Promise<void> {
    const c = await this.candidates.findById(candidateId);
    if (!c) {
      throw new AppError('Candidate not found.', 404, { code: 'NOT_FOUND' });
    }
  }

  private async getOwnedOrThrow(candidateId: bigint, documentId: bigint) {
    const row = await this.documents.findById(documentId);
    if (!row || row.candidateId !== candidateId) {
      throw new AppError('Document not found.', 404, { code: 'NOT_FOUND' });
    }
    return row;
  }

  async listByCandidate(candidateId: bigint) {
    await this.assertCandidateExists(candidateId);
    return this.documents.findByCandidateId(candidateId);
  }

  async create(candidateId: bigint, createdById: bigint, input: CreateDocumentInput) {
    await this.assertCandidateExists(candidateId);
    const file = Buffer.from(input.fileBase64, 'base64');
    return this.documents.create({
      fileName: input.fileName,
      file,
      candidate: { connect: { id: candidateId } },
      creator: { connect: { id: createdById } },
    });
  }

  async getById(candidateId: bigint, documentId: bigint): Promise<DocumentDetailResponse> {
    const row = await this.getOwnedOrThrow(candidateId, documentId);
    return {
      id: row.id,
      candidateId: row.candidateId,
      fileName: row.fileName,
      createdById: row.createdById,
      fileBase64: Buffer.from(row.file).toString('base64'),
    };
  }

  async remove(candidateId: bigint, documentId: bigint) {
    await this.getOwnedOrThrow(candidateId, documentId);
    return this.documents.delete(documentId);
  }
}
