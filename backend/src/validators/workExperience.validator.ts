import { z } from 'zod';

const dateOnly = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.')
  .refine((s) => !Number.isNaN(Date.parse(s)), 'Invalid date.');

/**
 * Validates work experience create/update payloads (calendar dates only).
 */
export const createWorkExperienceSchema = z
  .object({
    company: z.string().trim().min(1, 'Company is required.').max(200),
    jobTitle: z.string().trim().min(1, 'Job title is required.').max(200),
    startDate: dateOnly,
    endDate: dateOnly.optional().nullable(),
    description: z.string().trim().max(50000).optional().nullable(),
  })
  .refine(
    (data) => {
      if (!data.endDate) {
        return true;
      }
      return Date.parse(data.endDate) >= Date.parse(data.startDate);
    },
    { message: 'endDate must be on or after startDate.', path: ['endDate'] },
  );

/** Full replacement body for updating a work experience row (same rules as create). */
export const updateWorkExperienceSchema = createWorkExperienceSchema;

export type CreateWorkExperienceInput = z.infer<typeof createWorkExperienceSchema>;
export type UpdateWorkExperienceInput = z.infer<typeof updateWorkExperienceSchema>;
