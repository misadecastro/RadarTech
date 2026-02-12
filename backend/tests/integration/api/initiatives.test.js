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

async function createTestHierarchy() {
  const objRes = await request(app).post('/api/objectives').send({ title: 'Test Obj', pillar: 'COST_REDUCTION' });
  const krRes = await request(app).post(`/api/objectives/${objRes.body.id}/key-results`).send({ title: 'Test KR' });
  return { objectiveId: objRes.body.id, keyResultId: krRes.body.id };
}

describe('POST /api/key-results/:keyResultId/initiatives', () => {
  let keyResultId;

  beforeEach(async () => {
    const hierarchy = await createTestHierarchy();
    keyResultId = hierarchy.keyResultId;
  });

  test('returns 201 with status IN_PROGRESS and progress 0', async () => {
    const res = await request(app)
      .post(`/api/key-results/${keyResultId}/initiatives`)
      .send({ title: 'Migrar serviço de autenticação' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('Migrar serviço de autenticação');
    expect(res.body.status).toBe('IN_PROGRESS');
    expect(res.body.progress).toBe(0);
    expect(res.body.keyResultId).toBe(keyResultId);
  });

  test('returns 400 for missing title', async () => {
    const res = await request(app)
      .post(`/api/key-results/${keyResultId}/initiatives`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  test('returns 404 for invalid keyResultId', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post(`/api/key-results/${fakeId}/initiatives`)
      .send({ title: 'Test' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('KeyResultNotFoundError');
  });
});

describe('GET /api/key-results/:keyResultId/initiatives', () => {
  let keyResultId;

  beforeEach(async () => {
    const hierarchy = await createTestHierarchy();
    keyResultId = hierarchy.keyResultId;
  });

  test('returns 200 with data and total', async () => {
    await request(app).post(`/api/key-results/${keyResultId}/initiatives`).send({ title: 'Init 1' });
    await request(app).post(`/api/key-results/${keyResultId}/initiatives`).send({ title: 'Init 2' });

    const res = await request(app).get(`/api/key-results/${keyResultId}/initiatives`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(2);
  });

  test('returns empty list when none exist', async () => {
    const res = await request(app).get(`/api/key-results/${keyResultId}/initiatives`);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.total).toBe(0);
  });
});

// ==================== US4: UPDATE ====================
describe('PUT /api/initiatives/:id', () => {
  let keyResultId;
  let initiativeId;

  beforeEach(async () => {
    const hierarchy = await createTestHierarchy();
    keyResultId = hierarchy.keyResultId;
    const initRes = await request(app)
      .post(`/api/key-results/${keyResultId}/initiatives`)
      .send({ title: 'Test Initiative' });
    initiativeId = initRes.body.id;
  });

  test('returns 200 with updated progress', async () => {
    const res = await request(app)
      .put(`/api/initiatives/${initiativeId}`)
      .send({ progress: 60 });
    expect(res.status).toBe(200);
    expect(res.body.progress).toBe(60);
  });

  test('COMPLETED auto-sets progress to 100', async () => {
    const res = await request(app)
      .put(`/api/initiatives/${initiativeId}`)
      .send({ status: 'COMPLETED' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('COMPLETED');
    expect(res.body.progress).toBe(100);
  });

  test('returns 400 for editing progress when COMPLETED', async () => {
    await request(app).put(`/api/initiatives/${initiativeId}`).send({ status: 'COMPLETED' });
    const res = await request(app)
      .put(`/api/initiatives/${initiativeId}`)
      .send({ progress: 50 });
    expect(res.status).toBe(400);
  });

  test('CANCELLED preserves progress', async () => {
    await request(app).put(`/api/initiatives/${initiativeId}`).send({ progress: 40 });
    const res = await request(app)
      .put(`/api/initiatives/${initiativeId}`)
      .send({ status: 'CANCELLED' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
    expect(res.body.progress).toBe(40);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/initiatives/${fakeId}`)
      .send({ progress: 50 });
    expect(res.status).toBe(404);
  });

  test('returns 400 for invalid progress value', async () => {
    const res = await request(app)
      .put(`/api/initiatives/${initiativeId}`)
      .send({ progress: 150 });
    expect(res.status).toBe(400);
  });
});

// ==================== US6: GET BY ID / DELETE ====================
describe('GET /api/initiatives/:id', () => {
  test('returns 200 with initiative data', async () => {
    const hierarchy = await createTestHierarchy();
    const initRes = await request(app)
      .post(`/api/key-results/${hierarchy.keyResultId}/initiatives`)
      .send({ title: 'Test Initiative' });

    const res = await request(app).get(`/api/initiatives/${initRes.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(initRes.body.id);
    expect(res.body.title).toBe('Test Initiative');
    expect(res.body.status).toBe('IN_PROGRESS');
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/initiatives/${fakeId}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('InitiativeNotFoundError');
  });
});

describe('DELETE /api/initiatives/:id', () => {
  test('returns 204 on successful delete', async () => {
    const hierarchy = await createTestHierarchy();
    const initRes = await request(app)
      .post(`/api/key-results/${hierarchy.keyResultId}/initiatives`)
      .send({ title: 'To Delete' });

    const res = await request(app).delete(`/api/initiatives/${initRes.body.id}`);
    expect(res.status).toBe(204);

    const getRes = await request(app).get(`/api/initiatives/${initRes.body.id}`);
    expect(getRes.status).toBe(404);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).delete(`/api/initiatives/${fakeId}`);
    expect(res.status).toBe(404);
  });
});
