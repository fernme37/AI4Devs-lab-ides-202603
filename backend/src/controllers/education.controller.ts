import { Request, Response } from 'express';
import { EducationService } from '../services/education.service';
import { createEducationSchema, updateEducationSchema } from '../validators/education.validator';
import { parseBigIntId } from '../utils/ids';

const educationService = new EducationService();

/**
 * HTTP handlers for education resources nested under a candidate.
 */
export class EducationController {
  /** GET /api/candidates/:candidateId/education */
  list = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const rows = await educationService.listByCandidate(candidateId);
    res.json({ education: rows });
  };

  /** POST /api/candidates/:candidateId/education */
  create = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const body = createEducationSchema.parse(req.body);
    const row = await educationService.create(candidateId, body);
    res.status(201).json({ education: row });
  };

  /** PUT /api/candidates/:candidateId/education/:educationId */
  update = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const educationId = parseBigIntId(req.params.educationId, 'education id');
    const body = updateEducationSchema.parse(req.body);
    const row = await educationService.update(candidateId, educationId, body);
    res.json({ education: row });
  };

  /** DELETE /api/candidates/:candidateId/education/:educationId */
  remove = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const educationId = parseBigIntId(req.params.educationId, 'education id');
    await educationService.remove(candidateId, educationId);
    res.status(204).send();
  };
}
