import request from 'supertest';
import { createApp } from '../../app';
import { prisma } from '../../lib/prisma';

const app = createApp();

async function clearData(): Promise<void> {
  await prisma.$transaction([
    prisma.document.deleteMany(),
    prisma.education.deleteMany(),
    prisma.workExperience.deleteMany(),
    prisma.candidate.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

function uniqueEmail(): string {
  return `user_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`;
}

describe('ATS API integration', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await clearData();
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await clearData();
  });

  it('returns 401 when listing candidates without a session', async () => {
    const res = await request(app).get('/api/candidates');
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('registers, logs in, creates a candidate with nested resources', async () => {
    const agent = request.agent(app);
    const email = uniqueEmail();
    const password = 'password12';

    const reg = await agent.post('/api/auth/register').send({
      email,
      password,
      name: 'Test User',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.email).toBe(email);

    const login = await agent.post('/api/auth/login').send({ email, password });
    expect(login.status).toBe(200);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);

    const createCand = await agent.post('/api/candidates').send({
      name: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      phone: '+1-555-0100',
      address: 'London',
    });
    expect(createCand.status).toBe(201);
    const candidateId = createCand.body.candidate.id as string;

    const edu = await agent.post(`/api/candidates/${candidateId}/education`).send({
      educationDescription: 'Mathematics — Cambridge',
    });
    expect(edu.status).toBe(201);
    const eduId = edu.body.education.id as string;

    const listEdu = await agent.get(`/api/candidates/${candidateId}/education`);
    expect(listEdu.status).toBe(200);
    expect(listEdu.body.education).toHaveLength(1);

    const updEdu = await agent.put(`/api/candidates/${candidateId}/education/${eduId}`).send({
      educationDescription: 'Updated description',
    });
    expect(updEdu.status).toBe(200);

    const wx = await agent.post(`/api/candidates/${candidateId}/work-experience`).send({
      company: 'Analytical Engines Ltd',
      jobTitle: 'Engineer',
      startDate: '2020-01-01',
      endDate: '2021-06-30',
      description: 'Early computing',
    });
    expect(wx.status).toBe(201);
    const wxId = wx.body.workExperience.id as string;

    const wxUpd = await agent.put(`/api/candidates/${candidateId}/work-experience/${wxId}`).send({
      company: 'Analytical Engines Ltd',
      jobTitle: 'Lead Engineer',
      startDate: '2020-01-01',
      endDate: '2022-01-01',
    });
    expect(wxUpd.status).toBe(200);

    const fileContent = Buffer.from('hello pdf');
    const doc = await agent.post(`/api/candidates/${candidateId}/documents`).send({
      fileName: 'cv.pdf',
      fileBase64: fileContent.toString('base64'),
    });
    expect(doc.status).toBe(201);
    const docId = doc.body.document.id as string;

    const docGet = await agent.get(`/api/candidates/${candidateId}/documents/${docId}`);
    expect(docGet.status).toBe(200);
    expect(docGet.body.document.fileBase64).toBe(fileContent.toString('base64'));

    const list = await agent.get('/api/candidates');
    expect(list.status).toBe(200);
    expect(list.body.candidates.length).toBeGreaterThanOrEqual(1);

    await agent.delete(`/api/candidates/${candidateId}/documents/${docId}`);
    await agent.delete(`/api/candidates/${candidateId}/work-experience/${wxId}`);
    await agent.delete(`/api/candidates/${candidateId}/education/${eduId}`);
    await agent.delete(`/api/candidates/${candidateId}`);

    const listAfter = await agent.get('/api/candidates');
    expect(listAfter.body.candidates).toEqual([]);
  });

  it('returns validation errors for invalid candidate payload', async () => {
    const agent = request.agent(app);
    const email = uniqueEmail();
    await agent.post('/api/auth/register').send({ email, password: 'password12' });
    await agent.post('/api/auth/login').send({ email, password: 'password12' });

    const bad = await agent.post('/api/candidates').send({
      name: '',
      lastName: 'X',
      email: 'not-an-email',
      phone: '1',
      address: 'Addr',
    });
    expect(bad.status).toBe(400);
    expect(bad.body.code).toBe('VALIDATION_ERROR');
  });
});
