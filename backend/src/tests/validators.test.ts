import { createCandidateSchema } from '../validators/candidate.validator';
import { createWorkExperienceSchema } from '../validators/workExperience.validator';

describe('Zod validators', () => {
  it('createCandidateSchema rejects invalid email', () => {
    const result = createCandidateSchema.safeParse({
      name: 'A',
      lastName: 'B',
      email: 'bad',
      phone: '123',
      address: 'Street',
    });
    expect(result.success).toBe(false);
  });

  it('createWorkExperienceSchema rejects end before start', () => {
    const result = createWorkExperienceSchema.safeParse({
      company: 'Co',
      jobTitle: 'Dev',
      startDate: '2022-01-01',
      endDate: '2020-01-01',
    });
    expect(result.success).toBe(false);
  });
});
