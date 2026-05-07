import { Request, Response } from 'express';
import { CandidateService } from '../services/candidate.service';
import { createCandidateSchema, updateCandidateSchema } from '../validators/candidate.validator';
import { parseBigIntId, sessionUserIdBigInt } from '../utils/ids';

const candidateService = new CandidateService();

/**
 * HTTP handlers for candidate collection and item routes under `/api/candidates`.
 */
export class CandidateController {
  /** GET /api/candidates */
  list = async (_req: Request, res: Response): Promise<void> => {
    const rows = await candidateService.list();
    res.json({ candidates: rows });
  };

  /** GET /api/candidates/:id */
  getById = async (req: Request, res: Response): Promise<void> => {
    const id = parseBigIntId(req.params.id, 'candidate id');
    const row = await candidateService.getById(id);
    res.json({ candidate: row });
  };

  /** POST /api/candidates */
  create = async (req: Request, res: Response): Promise<void> => {
    const body = createCandidateSchema.parse(req.body);
    const createdById = sessionUserIdBigInt(req.session.userId);
    const candidate = await candidateService.create(createdById, body);
    res.status(201).json({ candidate });
  };

  /** PUT /api/candidates/:id */
  update = async (req: Request, res: Response): Promise<void> => {
    const id = parseBigIntId(req.params.id, 'candidate id');
    const body = updateCandidateSchema.parse(req.body);
    const candidate = await candidateService.update(id, body);
    res.json({ candidate });
  };

  /** DELETE /api/candidates/:id */
  remove = async (req: Request, res: Response): Promise<void> => {
    const id = parseBigIntId(req.params.id, 'candidate id');
    await candidateService.remove(id);
    res.status(204).send();
  };
}
