import { Router } from 'express';
import { CandidateController } from '../controllers/candidate.controller';
import { EducationController } from '../controllers/education.controller';
import { WorkExperienceController } from '../controllers/workExperience.controller';
import { DocumentController } from '../controllers/document.controller';
import { asyncHandler } from '../middleware/asyncHandler';
import { requireAuth } from '../middleware/requireAuth';

const candidateController = new CandidateController();
const educationController = new EducationController();
const workExperienceController = new WorkExperienceController();
const documentController = new DocumentController();

const router = Router();
router.use(requireAuth);

const educationRouter = Router({ mergeParams: true });
educationRouter.get('/', asyncHandler(educationController.list));
educationRouter.post('/', asyncHandler(educationController.create));
educationRouter.put('/:educationId', asyncHandler(educationController.update));
educationRouter.delete('/:educationId', asyncHandler(educationController.remove));

const workExperienceRouter = Router({ mergeParams: true });
workExperienceRouter.get('/', asyncHandler(workExperienceController.list));
workExperienceRouter.post('/', asyncHandler(workExperienceController.create));
workExperienceRouter.put('/:workExperienceId', asyncHandler(workExperienceController.update));
workExperienceRouter.delete('/:workExperienceId', asyncHandler(workExperienceController.remove));

const documentRouter = Router({ mergeParams: true });
documentRouter.get('/', asyncHandler(documentController.list));
documentRouter.post('/', asyncHandler(documentController.create));
documentRouter.get('/:documentId', asyncHandler(documentController.getById));
documentRouter.delete('/:documentId', asyncHandler(documentController.remove));

/**
 * @openapi
 * tags:
 *   - name: Candidates
 *     description: Candidate CRUD (authenticated)
 * /api/candidates:
 *   get:
 *     tags: [Candidates]
 *     summary: List candidates with nested relations
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '200': { description: OK }
 *   post:
 *     tags: [Candidates]
 *     summary: Create candidate (createdBy from session)
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '201': { description: Created }
 */
router.get('/', asyncHandler(candidateController.list));
router.post('/', asyncHandler(candidateController.create));

router.use('/:candidateId/education', educationRouter);
router.use('/:candidateId/work-experience', workExperienceRouter);
router.use('/:candidateId/documents', documentRouter);

/**
 * @openapi
 * /api/candidates/{id}:
 *   get:
 *     tags: [Candidates]
 *     summary: Get candidate by id
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       '200': { description: OK }
 *       '404': { description: Not found }
 */
router.get('/:id', asyncHandler(candidateController.getById));
router.put('/:id', asyncHandler(candidateController.update));
router.delete('/:id', asyncHandler(candidateController.remove));

export default router;
