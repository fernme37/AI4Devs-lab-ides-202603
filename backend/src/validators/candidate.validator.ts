import { z } from 'zod';

const emailSchema = z.string().trim().email('Invalid email format.').max(255);

const candidateCore = {
  name: z.string().trim().min(1, 'Name is required.').max(100),
  lastName: z.string().trim().min(1, 'Last name is required.').max(100),
  email: emailSchema,
  phone: z.string().trim().min(1, 'Phone is required.').max(30),
  address: z.string().trim().min(1, 'Address is required.').max(10000),
};

/**
 * Validates body for creating a candidate (`createdById` comes from the session, not the body).
 */
export const createCandidateSchema = z.object(candidateCore);

/**
 * Validates body for updating a candidate (all fields optional partial update).
 */
export const updateCandidateSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    email: emailSchema.optional(),
    phone: z.string().trim().min(1).max(30).optional(),
    address: z.string().trim().min(1).max(10000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field must be provided for update.' });

export type CreateCandidateInput = z.infer<typeof createCandidateSchema>;
export type UpdateCandidateInput = z.infer<typeof updateCandidateSchema>;
