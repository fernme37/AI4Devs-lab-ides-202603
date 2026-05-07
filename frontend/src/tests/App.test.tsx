import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

function jsonResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response;
}

describe('ATS app shell', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('shows the login page when there is no active session', async () => {
    global.fetch = jest.fn().mockResolvedValue(jsonResponse({ error: 'Not authenticated' }, false, 401));

    render(<App />);

    expect(await screen.findByRole('button', { name: /login/i })).toBeInTheDocument();
    expect(screen.getByText(/Applicant Tracking System/i)).toBeInTheDocument();
  });

  test('loads the candidates dashboard for an authenticated user', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce(jsonResponse({ user: { id: '1', email: 'recruiter@example.com', name: 'Recruiter' } }))
      .mockResolvedValueOnce(
        jsonResponse({
          candidates: [
            {
              id: '10',
              name: 'Ada',
              lastName: 'Lovelace',
              email: 'ada@example.com',
              phone: '+1-555-0100',
              address: 'London',
              createdById: '1',
              education: [],
              workExperience: [],
              documents: [],
            },
          ],
        }),
      );

    render(<App />);

    expect(await screen.findByText('ATS Candidates')).toBeInTheDocument();
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getAllByText('Recruiter')).toHaveLength(2);
  });

  test('validates candidate data before saving a new candidate', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce(jsonResponse({ user: { id: '1', email: 'recruiter@example.com', name: 'Recruiter' } }))
      .mockResolvedValueOnce(jsonResponse({ candidates: [] }));

    render(<App />);

    fireEvent.click(await screen.findByRole('button', { name: /add new candidate/i }));
    fireEvent.click(screen.getByRole('button', { name: /^save$/i }));

    await waitFor(() => {
      expect(screen.getByText('Name is required.')).toBeInTheDocument();
      expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    });
  });
});
