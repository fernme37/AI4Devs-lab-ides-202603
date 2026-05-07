import { z } from 'zod';

/**
 * Validates education entry create/update payloads.
 */
export const createEducationSchema = z.object({
  educationDescription: z.string().trim().min(1, 'Education description is required.').max(50000),
});

export const updateEducationSchema = z.object({
  educationDescription: z.string().trim().min(1).max(50000),
});

export type CreateEducationInput = z.infer<typeof createEducationSchema>;
export type UpdateEducationInput = z.infer<typeof updateEducationSchema>;
