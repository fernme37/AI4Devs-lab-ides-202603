import { Request, Response } from 'express';
import { WorkExperienceService } from '../services/workExperience.service';
import { createWorkExperienceSchema, updateWorkExperienceSchema } from '../validators/workExperience.validator';
import { parseBigIntId } from '../utils/ids';

const workExperienceService = new WorkExperienceService();

/**
 * HTTP handlers for work experience resources nested under a candidate.
 */
export class WorkExperienceController {
  /** GET /api/candidates/:candidateId/work-experience */
  list = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const rows = await workExperienceService.listByCandidate(candidateId);
    res.json({ workExperience: rows });
  };

  /** POST /api/candidates/:candidateId/work-experience */
  create = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const body = createWorkExperienceSchema.parse(req.body);
    const row = await workExperienceService.create(candidateId, body);
    res.status(201).json({ workExperience: row });
  };

  /** PUT /api/candidates/:candidateId/work-experience/:workExperienceId */
  update = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const workExperienceId = parseBigIntId(req.params.workExperienceId, 'work experience id');
    const body = updateWorkExperienceSchema.parse(req.body);
    const row = await workExperienceService.update(candidateId, workExperienceId, body);
    res.json({ workExperience: row });
  };

  /** DELETE /api/candidates/:candidateId/work-experience/:workExperienceId */
  remove = async (req: Request, res: Response): Promise<void> => {
    const candidateId = parseBigIntId(req.params.candidateId, 'candidate id');
    const workExperienceId = parseBigIntId(req.params.workExperienceId, 'work experience id');
    await workExperienceService.remove(candidateId, workExperienceId);
    res.status(204).send();
  };
}
