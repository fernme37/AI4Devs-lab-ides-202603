import { CandidatePayload, DocumentPayload, EducationPayload, WorkExperiencePayload } from '../types/ats';

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

/**
 * Validates candidate fields using the same required and length rules as the backend.
 */
export function validateCandidate(payload: CandidatePayload): FieldErrors<keyof CandidatePayload> {
  const errors: FieldErrors<keyof CandidatePayload> = {};

  if (!payload.name.trim()) errors.name = 'Name is required.';
  if (payload.name.trim().length > 100) errors.name = 'Name must be 100 characters or less.';
  if (!payload.lastName.trim()) errors.lastName = 'Last name is required.';
  if (payload.lastName.trim().length > 100) errors.lastName = 'Last name must be 100 characters or less.';
  if (!emailPattern.test(payload.email.trim())) errors.email = 'Enter a valid email address.';
  if (payload.email.trim().length > 255) errors.email = 'Email must be 255 characters or less.';
  if (!payload.phone.trim()) errors.phone = 'Phone number is required.';
  if (payload.phone.trim().length > 30) errors.phone = 'Phone number must be 30 characters or less.';
  if (!payload.address.trim()) errors.address = 'Address is required.';
  if (payload.address.trim().length > 10000) errors.address = 'Address must be 10,000 characters or less.';

  return errors;
}

/**
 * Validates education input before it is staged in the candidate modal.
 */
export function validateEducation(payload: EducationPayload): FieldErrors<keyof EducationPayload> {
  if (!payload.educationDescription.trim()) {
    return { educationDescription: 'Education description is required.' };
  }
  if (payload.educationDescription.trim().length > 50000) {
    return { educationDescription: 'Education description must be 50,000 characters or less.' };
  }
  return {};
}

/**
 * Validates work experience date and text rules from the API validators.
 */
export function validateWorkExperience(payload: WorkExperiencePayload): FieldErrors<keyof WorkExperiencePayload> {
  const errors: FieldErrors<keyof WorkExperiencePayload> = {};
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!payload.company.trim()) errors.company = 'Company is required.';
  if (payload.company.trim().length > 200) errors.company = 'Company must be 200 characters or less.';
  if (!payload.jobTitle.trim()) errors.jobTitle = 'Job title is required.';
  if (payload.jobTitle.trim().length > 200) errors.jobTitle = 'Job title must be 200 characters or less.';
  if (!datePattern.test(payload.startDate)) errors.startDate = 'Start date is required.';
  if (payload.endDate && !datePattern.test(payload.endDate)) errors.endDate = 'End date must be a valid date.';
  if (payload.endDate && payload.startDate && Date.parse(payload.endDate) < Date.parse(payload.startDate)) {
    errors.endDate = 'End date must be on or after start date.';
  }
  if ((payload.description ?? '').trim().length > 50000) {
    errors.description = 'Description must be 50,000 characters or less.';
  }

  return errors;
}

/**
 * Validates document upload metadata and the decoded 10 MiB backend limit.
 */
export function validateDocument(payload: DocumentPayload): FieldErrors<keyof DocumentPayload> {
  const errors: FieldErrors<keyof DocumentPayload> = {};
  if (!payload.fileName.trim()) errors.fileName = 'File name is required.';
  if (payload.fileName.trim().length > 255) errors.fileName = 'File name must be 255 characters or less.';
  if (!payload.fileBase64) errors.fileBase64 = 'File content is required.';
  const decodedBytes = payload.fileBase64 ? Math.ceil((payload.fileBase64.length * 3) / 4) : 0;
  if (decodedBytes > MAX_DOCUMENT_BYTES) errors.fileBase64 = 'File must be 10 MiB or smaller.';
  return errors;
}

/**
 * Reports whether a validation result has at least one error.
 */
export function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}
