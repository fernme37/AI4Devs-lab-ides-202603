import { Request, Response } from 'express';
import { DocumentService } from '../services/document.service';
import { createDocumentSchema } from '../validators/document.validator';
import { parseBigIntId, sessionUserIdBigInt } from '../utils/ids';

const documentService = new DocumentService();

/**
 * HTTP handlers for document resources nested under a candidate (binary stored server-side; JSON uses base64).
 */
export class DocumentController {
  /** GET /api/candidates/:candidateId/documents */
  list = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const rows = await documentService.listByCandidate(candidateId);
    res.json({ documents: rows });
  };

  /** GET /api/candidates/:candidateId/documents/:documentId */
  getById = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const documentId = parseBigIntId(req.params.documentId, 'document id');
    const doc = await documentService.getById(candidateId, documentId);
    res.json({ document: doc });
  };

  /** POST /api/candidates/:candidateId/documents */
  create = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const body = createDocumentSchema.parse(req.body);
    const createdById = sessionUserIdBigInt(req.session.userId);
    const row = await documentService.create(candidateId, createdById, body);
    res.status(201).json({
      document: {
        id: row.id,
        candidateId: row.candidateId,
        fileName: row.fileName,
        createdById: row.createdById,
      },
    });
  };

  /** DELETE /api/candidates/:candidateId/documents/:documentId */
  remove = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const documentId = parseBigIntId(req.params.documentId, 'document id');
    await documentService.remove(candidateId, documentId);
    res.status(204).send();
  };
}
