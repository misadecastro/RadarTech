const mongoose = require('mongoose');
const request = require('supertest');
const createApp = require('../../../src/infrastructure/web/app');
const createEvaluationRoutes = require('../../../src/infrastructure/web/routes/evaluationRoutes');
const createObjectiveRoutes = require('../../../src/infrastructure/web/routes/objectiveRoutes');
const createKeyResultRoutes = require('../../../src/infrastructure/web/routes/keyResultRoutes');
const createInitiativeRoutes = require('../../../src/infrastructure/web/routes/initiativeRoutes');
const ObjectiveModel = require('../../../src/infrastructure/database/models/ObjectiveModel');
const KeyResultModel = require('../../../src/infrastructure/database/models/KeyResultModel');
const InitiativeModel = require('../../../src/infrastructure/database/models/InitiativeModel');

let app;

beforeAll(async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/radartech_test';
  await mongoose.connect(uri);
  const evaluationRoutes = createEvaluationRoutes();
  const objectiveRoutes = createObjectiveRoutes();
  const keyResultRoutes = createKeyResultRoutes();
  const initiativeRoutes = createInitiativeRoutes();
  app = createApp({ evaluationRoutes, objectiveRoutes, keyResultRoutes, initiativeRoutes });
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await InitiativeModel.deleteMany({});
  await KeyResultModel.deleteMany({});
  await ObjectiveModel.deleteMany({});
});

describe('POST /api/objectives/:objectiveId/key-results', () => {
  let objectiveId;

  beforeEach(async () => {
    const res = await request(app).post('/api/objectives').send({ title: 'Test Objective', pillar: 'COST_REDUCTION' });
    objectiveId = res.body.id;
  });

  test('returns 201 with valid body', async () => {
    const res = await request(app)
      .post(`/api/objectives/${objectiveId}/key-results`)
      .send({ title: 'Migrar 3 serviços para cloud' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('Migrar 3 serviços para cloud');
    expect(res.body.objectiveId).toBe(objectiveId);
  });

  test('returns 400 for missing title', async () => {
    const res = await request(app)
      .post(`/api/objectives/${objectiveId}/key-results`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  test('returns 404 for invalid objectiveId', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post(`/api/objectives/${fakeId}/key-results`)
      .send({ title: 'Test KR' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('ObjectiveNotFoundError');
  });
});

describe('GET /api/objectives/:objectiveId/key-results', () => {
  let objectiveId;

  beforeEach(async () => {
    const res = await request(app).post('/api/objectives').send({ title: 'Test Objective', pillar: 'INNOVATION' });
    objectiveId = res.body.id;
  });

  test('returns 200 with data and total', async () => {
    await request(app).post(`/api/objectives/${objectiveId}/key-results`).send({ title: 'KR 1' });
    await request(app).post(`/api/objectives/${objectiveId}/key-results`).send({ title: 'KR 2' });

    const res = await request(app).get(`/api/objectives/${objectiveId}/key-results`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(2);
  });

  test('returns empty list when none exist', async () => {
    const res = await request(app).get(`/api/objectives/${objectiveId}/key-results`);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.total).toBe(0);
  });
});

// ==================== US5: GET DETAIL WITH PROGRESS ====================
describe('GET /api/key-results/:id', () => {
  test('returns 200 with computed progress and initiatives', async () => {
    const objRes = await request(app).post('/api/objectives').send({ title: 'Obj', pillar: 'COST_REDUCTION' });
    const krRes = await request(app).post(`/api/objectives/${objRes.body.id}/key-results`).send({ title: 'KR' });
    await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init 1' });
    const initRes = await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init 2' });
    await request(app).put(`/api/initiatives/${initRes.body.id}`).send({ progress: 60 });

    const res = await request(app).get(`/api/key-results/${krRes.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(krRes.body.id);
    expect(res.body.initiatives).toHaveLength(2);
    expect(res.body.progress).toBe(30); // avg(0, 60)
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/key-results/${fakeId}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('KeyResultNotFoundError');
  });
});

// ==================== US6: UPDATE/DELETE ====================
describe('PUT /api/key-results/:id', () => {
  let objectiveId;
  let keyResultId;

  beforeEach(async () => {
    const objRes = await request(app).post('/api/objectives').send({ title: 'Obj', pillar: 'COST_REDUCTION' });
    objectiveId = objRes.body.id;
    const krRes = await request(app).post(`/api/objectives/${objectiveId}/key-results`).send({ title: 'Original KR' });
    keyResultId = krRes.body.id;
  });

  test('returns 200 with updated title', async () => {
    const res = await request(app).put(`/api/key-results/${keyResultId}`).send({ title: 'Updated KR' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated KR');
    expect(res.body.objectiveId).toBe(objectiveId);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).put(`/api/key-results/${fakeId}`).send({ title: 'Test' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('KeyResultNotFoundError');
  });
});

describe('DELETE /api/key-results/:id', () => {
  test('returns 204 and cascades to initiatives', async () => {
    const objRes = await request(app).post('/api/objectives').send({ title: 'Obj', pillar: 'COST_REDUCTION' });
    const krRes = await request(app).post(`/api/objectives/${objRes.body.id}/key-results`).send({ title: 'KR' });
    await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init' });

    const res = await request(app).delete(`/api/key-results/${krRes.body.id}`);
    expect(res.status).toBe(204);

    const getRes = await request(app).get(`/api/key-results/${krRes.body.id}`);
    expect(getRes.status).toBe(404);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).delete(`/api/key-results/${fakeId}`);
    expect(res.status).toBe(404);
  });
});
