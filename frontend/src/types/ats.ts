/**
 * Shared frontend types that mirror the ATS backend API contracts.
 */
export interface User {
  id: string;
  email: string;
  name: string | null;
}

export interface Education {
  id: string;
  candidateId: string;
  educationDescription: string;
}

export interface WorkExperience {
  id: string;
  candidateId: string;
  company: string;
  jobTitle: string;
  startDate: string;
  endDate: string | null;
  description: string | null;
}

export interface CandidateDocument {
  id: string;
  candidateId: string;
  fileName: string;
  createdById: string;
}

export interface Candidate {
  id: string;
  name: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  createdById: string;
  education: Education[];
  workExperience: WorkExperience[];
  documents: CandidateDocument[];
}

export interface CandidatePayload {
  name: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

export interface EducationPayload {
  educationDescription: string;
}

export interface WorkExperiencePayload {
  company: string;
  jobTitle: string;
  startDate: string;
  endDate: string | null;
  description: string | null;
}

export interface DocumentPayload {
  fileName: string;
  fileBase64: string;
}

export interface ApiErrorShape {
  error?: string;
  code?: string;
  fields?: Record<string, string[]>;
}

export type NoticeTone = 'success' | 'error' | 'info';
