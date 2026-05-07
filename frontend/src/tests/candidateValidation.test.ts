import {
  hasErrors,
  validateCandidate,
  validateDocument,
  validateEducation,
  validateWorkExperience,
} from '../validation/candidateValidation';

describe('candidate browser validation', () => {
  test('accepts a valid candidate payload', () => {
    const errors = validateCandidate({
      name: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      phone: '+1-555-0100',
      address: 'London',
    });

    expect(hasErrors(errors)).toBe(false);
  });

  test('rejects required and malformed candidate fields', () => {
    const errors = validateCandidate({
      name: '',
      lastName: '',
      email: 'bad-email',
      phone: '',
      address: '',
    });

    expect(errors.name).toBe('Name is required.');
    expect(errors.lastName).toBe('Last name is required.');
    expect(errors.email).toBe('Enter a valid email address.');
    expect(errors.phone).toBe('Phone number is required.');
    expect(errors.address).toBe('Address is required.');
  });

  test('validates education description', () => {
    expect(validateEducation({ educationDescription: '' }).educationDescription).toBe('Education description is required.');
  });

  test('validates work experience dates', () => {
    const errors = validateWorkExperience({
      company: 'Acme',
      jobTitle: 'Engineer',
      startDate: '2024-02-02',
      endDate: '2024-01-01',
      description: null,
    });

    expect(errors.endDate).toBe('End date must be on or after start date.');
  });

  test('validates document size limit', () => {
    const errors = validateDocument({
      fileName: 'cv.pdf',
      fileBase64: 'a'.repeat(14_000_000),
    });

    expect(errors.fileBase64).toBe('File must be 10 MiB or smaller.');
  });
});
