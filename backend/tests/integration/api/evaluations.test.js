const mongoose = require('mongoose');
const request = require('supertest');
const createApp = require('../../../src/infrastructure/web/app');
const createEvaluationRoutes = require('../../../src/infrastructure/web/routes/evaluationRoutes');
const EvaluationModel = require('../../../src/infrastructure/database/models/EvaluationModel');

let app;

beforeAll(async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/radartech_test';
  await mongoose.connect(uri);
  const evaluationRoutes = createEvaluationRoutes();
  app = createApp({ evaluationRoutes });
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await EvaluationModel.deleteMany({});
});

// ==================== US1: CREATE ====================
describe('POST /api/evaluations', () => {
  const validBody = {
    month: 1, year: 2026,
    costReductionScore: 8, peopleCareScore: 6, innovationScore: 3,
    positivePoints: 'Great teamwork', negativePoints: 'Needs docs',
  };

  test('returns 201 with valid body', async () => {
    const res = await request(app).post('/api/evaluations').send(validBody);
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.month).toBe(1);
    expect(res.body.year).toBe(2026);
    expect(res.body.costReductionScore).toBe(8);
    expect(res.body.createdAt).toBeDefined();
  });

  test('returns 400 for missing month', async () => {
    const { month, ...body } = validBody;
    const res = await request(app).post('/api/evaluations').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  test('returns 400 for missing year', async () => {
    const { year, ...body } = validBody;
    const res = await request(app).post('/api/evaluations').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  test('returns 400 for invalid score (11)', async () => {
    const res = await request(app)
      .post('/api/evaluations')
      .send({ ...validBody, costReductionScore: 11 });
    expect(res.status).toBe(400);
  });

  test('returns 400 for invalid score (-1)', async () => {
    const res = await request(app)
      .post('/api/evaluations')
      .send({ ...validBody, peopleCareScore: -1 });
    expect(res.status).toBe(400);
  });

  test('returns 400 for decimal score', async () => {
    const res = await request(app)
      .post('/api/evaluations')
      .send({ ...validBody, innovationScore: 3.5 });
    expect(res.status).toBe(400);
  });

  test('returns 409 for duplicate competency', async () => {
    await request(app).post('/api/evaluations').send(validBody);
    const res = await request(app).post('/api/evaluations').send(validBody);
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('DuplicateCompetencyError');
  });
});

// ==================== US2: LIST & GET ====================
describe('GET /api/evaluations', () => {
  test('returns 200 with data array and total', async () => {
    await request(app).post('/api/evaluations').send({
      month: 1, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
    });
    await request(app).post('/api/evaluations').send({
      month: 2, year: 2026, costReductionScore: 7, peopleCareScore: 8, innovationScore: 6,
    });

    const res = await request(app).get('/api/evaluations');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(2);
    expect(res.body.data[0].month).toBe(2);
    expect(res.body.data[1].month).toBe(1);
  });

  test('returns empty list when no evaluations', async () => {
    const res = await request(app).get('/api/evaluations');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.total).toBe(0);
  });
});

describe('GET /api/evaluations/:id', () => {
  test('returns 200 for existing evaluation', async () => {
    const created = await request(app).post('/api/evaluations').send({
      month: 5, year: 2026, costReductionScore: 9, peopleCareScore: 7, innovationScore: 8,
    });
    const res = await request(app).get(`/api/evaluations/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.month).toBe(5);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/evaluations/${fakeId}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('EvaluationNotFoundError');
  });
});

// ==================== US3: UPDATE ====================
describe('PUT /api/evaluations/:id', () => {
  let createdId;

  beforeEach(async () => {
    const res = await request(app).post('/api/evaluations').send({
      month: 3, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
      positivePoints: 'Original', negativePoints: '',
    });
    createdId = res.body.id;
  });

  test('returns 200 with updated data', async () => {
    const res = await request(app).put(`/api/evaluations/${createdId}`).send({
      month: 3, year: 2026, costReductionScore: 9, peopleCareScore: 7, innovationScore: 8,
      positivePoints: 'Updated', negativePoints: 'New issue',
    });
    expect(res.status).toBe(200);
    expect(res.body.costReductionScore).toBe(9);
    expect(res.body.positivePoints).toBe('Updated');
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).put(`/api/evaluations/${fakeId}`).send({
      month: 3, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
    });
    expect(res.status).toBe(404);
  });

  test('returns 409 for duplicate competency change', async () => {
    await request(app).post('/api/evaluations').send({
      month: 4, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
    });
    const res = await request(app).put(`/api/evaluations/${createdId}`).send({
      month: 4, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
    });
    expect(res.status).toBe(409);
  });

  test('returns 400 for invalid score', async () => {
    const res = await request(app).put(`/api/evaluations/${createdId}`).send({
      month: 3, year: 2026, costReductionScore: 15, peopleCareScore: 5, innovationScore: 5,
    });
    expect(res.status).toBe(400);
  });
});

// ==================== US4: DELETE ====================
describe('DELETE /api/evaluations/:id', () => {
  test('returns 204 on successful delete', async () => {
    const created = await request(app).post('/api/evaluations').send({
      month: 7, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
    });
    const res = await request(app).delete(`/api/evaluations/${created.body.id}`);
    expect(res.status).toBe(204);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).delete(`/api/evaluations/${fakeId}`);
    expect(res.status).toBe(404);
  });

  test('evaluation no longer appears in list after deletion', async () => {
    const created = await request(app).post('/api/evaluations').send({
      month: 8, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
    });
    await request(app).delete(`/api/evaluations/${created.body.id}`);
    const list = await request(app).get('/api/evaluations');
    expect(list.body.data).toHaveLength(0);
  });
});
