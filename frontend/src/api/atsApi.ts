import {
  ApiErrorShape,
  Candidate,
  CandidateDocument,
  CandidatePayload,
  DocumentPayload,
  Education,
  EducationPayload,
  User,
  WorkExperience,
  WorkExperiencePayload,
} from '../types/ats';

const API_BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3010/api';

/**
 * Error type used by the API client so components can show backend messages safely.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly fields?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Reads and normalizes an API response body.
 */
async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const body = text ? (JSON.parse(text) as ApiErrorShape & T) : ({} as T);

  if (!response.ok) {
    const errorBody = body as ApiErrorShape;
    throw new ApiError(
      errorBody.error ?? 'The server could not complete the request.',
      response.status,
      errorBody.code,
      errorBody.fields,
    );
  }

  return body as T;
}

/**
 * Executes authenticated JSON requests against the ATS backend.
 */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  return parseResponse<T>(response);
}

/**
 * API facade for auth, candidates, and nested candidate resources.
 */
export const atsApi = {
  async login(email: string, password: string): Promise<User> {
    const body = await request<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return body.user;
  },

  async me(): Promise<User> {
    const body = await request<{ user: User }>('/auth/me');
    return body.user;
  },

  async logout(): Promise<void> {
    await request('/auth/logout', { method: 'POST' });
  },

  async listCandidates(): Promise<Candidate[]> {
    const body = await request<{ candidates: Candidate[] }>('/candidates');
    return body.candidates;
  },

  async createCandidate(payload: CandidatePayload): Promise<Candidate> {
    const body = await request<{ candidate: Candidate }>('/candidates', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return body.candidate;
  },

  async updateCandidate(id: string, payload: CandidatePayload): Promise<Candidate> {
    const body = await request<{ candidate: Candidate }>(`/candidates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return body.candidate;
  },

  async createEducation(candidateId: string, payload: EducationPayload): Promise<Education> {
    const body = await request<{ education: Education }>(`/candidates/${candidateId}/education`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return body.education;
  },

  async deleteEducation(candidateId: string, educationId: string): Promise<void> {
    await request(`/candidates/${candidateId}/education/${educationId}`, { method: 'DELETE' });
  },

  async createWorkExperience(candidateId: string, payload: WorkExperiencePayload): Promise<WorkExperience> {
    const body = await request<{ workExperience: WorkExperience }>(`/candidates/${candidateId}/work-experience`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return body.workExperience;
  },

  async deleteWorkExperience(candidateId: string, workExperienceId: string): Promise<void> {
    await request(`/candidates/${candidateId}/work-experience/${workExperienceId}`, { method: 'DELETE' });
  },

  async createDocument(candidateId: string, payload: DocumentPayload): Promise<CandidateDocument> {
    const body = await request<{ document: CandidateDocument }>(`/candidates/${candidateId}/documents`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return body.document;
  },

  async deleteDocument(candidateId: string, documentId: string): Promise<void> {
    await request(`/candidates/${candidateId}/documents/${documentId}`, { method: 'DELETE' });
  },
};
