import { Prisma, Document } from '@prisma/client';
import { prisma } from '../lib/prisma';

const listSelect = {
  id: true,
  candidateId: true,
  fileName: true,
  createdById: true,
} satisfies Prisma.DocumentSelect;

export type DocumentListRow = Prisma.DocumentGetPayload<{ select: typeof listSelect }>;

/**
 * Persistence layer for {@link Document} binary attachments linked to a candidate.
 */
export class DocumentRepository {
  constructor(private readonly db = prisma) {}

  findByCandidateId(candidateId: bigint): Promise<DocumentListRow[]> {
    return this.db.document.findMany({
      where: { candidateId },
      select: listSelect,
      orderBy: { id: 'asc' },
    });
  }

  findById(id: bigint): Promise<Document | null> {
    return this.db.document.findUnique({ where: { id } });
  }

  create(data: Prisma.DocumentCreateInput): Promise<Document> {
    return this.db.document.create({ data });
  }

  delete(id: bigint): Promise<Document> {
    return this.db.document.delete({ where: { id } });
  }
}
