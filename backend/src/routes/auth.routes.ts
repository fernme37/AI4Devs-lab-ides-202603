import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { asyncHandler } from '../middleware/asyncHandler';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();
const authController = new AuthController();

/**
 * @openapi
 * tags:
 *   - name: Auth
 *     description: Session-based authentication
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *               name: { type: string }
 *     responses:
 *       '201': { description: Created }
 *       '400': { description: Validation error }
 *       '409': { description: Email already registered }
 */
router.post('/register', asyncHandler(authController.register));

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in and create a session cookie
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       '200': { description: OK }
 *       '401': { description: Invalid credentials }
 */
router.post('/login', asyncHandler(authController.login));

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Destroy the current session
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '204': { description: No content }
 */
router.post('/logout', requireAuth, asyncHandler(authController.logout));

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Current authenticated user
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '200': { description: OK }
 *       '401': { description: Not authenticated }
 */
router.get('/me', requireAuth, asyncHandler(authController.me));

export default router;
