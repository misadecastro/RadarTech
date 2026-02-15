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

describe('POST /api/objectives', () => {
  test('returns 201 with valid body', async () => {
    const res = await request(app).post('/api/objectives').send({
      title: 'Reduzir custos de infraestrutura em 20%',
      pillar: 'COST_REDUCTION',
    });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('Reduzir custos de infraestrutura em 20%');
    expect(res.body.pillar).toBe('COST_REDUCTION');
    expect(res.body.createdAt).toBeDefined();
  });

  test('returns 201 with description in response', async () => {
    const res = await request(app).post('/api/objectives').send({
      title: 'Obj com descrição',
      pillar: 'COST_REDUCTION',
      description: 'Detalhes sobre o objetivo de redução de custos.',
    });
    expect(res.status).toBe(201);
    expect(res.body.description).toBe('Detalhes sobre o objetivo de redução de custos.');
  });

  test('returns 201 without description (backward compatible)', async () => {
    const res = await request(app).post('/api/objectives').send({
      title: 'Obj sem descrição',
      pillar: 'INNOVATION',
    });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Obj sem descrição');
  });

  test('returns 400 when description exceeds 1000 characters', async () => {
    const res = await request(app).post('/api/objectives').send({
      title: 'Obj',
      pillar: 'COST_REDUCTION',
      description: 'a'.repeat(1001),
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  test('returns 400 for missing title', async () => {
    const res = await request(app).post('/api/objectives').send({
      pillar: 'COST_REDUCTION',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  test('returns 400 for invalid pillar', async () => {
    const res = await request(app).post('/api/objectives').send({
      title: 'Test',
      pillar: 'INVALID',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });
});

describe('GET /api/objectives', () => {
  test('returns 200 with data array and total', async () => {
    await request(app).post('/api/objectives').send({ title: 'Obj 1', pillar: 'COST_REDUCTION' });
    await request(app).post('/api/objectives').send({ title: 'Obj 2', pillar: 'INNOVATION' });

    const res = await request(app).get('/api/objectives');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(2);
  });

  test('returns empty list when none exist', async () => {
    const res = await request(app).get('/api/objectives');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.total).toBe(0);
  });

  // ==================== US2: PROGRESS IN LISTING ====================
  test('returns computed progress for each objective', async () => {
    const objRes = await request(app).post('/api/objectives').send({ title: 'Obj', pillar: 'COST_REDUCTION' });
    const krRes = await request(app).post(`/api/objectives/${objRes.body.id}/key-results`).send({ title: 'KR 1' });
    await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init 1' });
    const init2 = await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init 2' });
    await request(app).put(`/api/initiatives/${init2.body.id}`).send({ progress: 80 });

    const res = await request(app).get('/api/objectives');
    expect(res.status).toBe(200);
    // KR: avg(0, 80) = 40, Obj: avg(40) = 40
    expect(res.body.data[0].progress).toBe(40);
  });

  test('returns 0 progress for objective without key results', async () => {
    await request(app).post('/api/objectives').send({ title: 'Empty Obj', pillar: 'INNOVATION' });

    const res = await request(app).get('/api/objectives');
    expect(res.status).toBe(200);
    expect(res.body.data[0].progress).toBe(0);
  });
});

// ==================== US5: GET DETAIL WITH PROGRESS ====================
describe('GET /api/objectives/:id', () => {
  test('returns 200 with computed progress and key results', async () => {
    const objRes = await request(app).post('/api/objectives').send({ title: 'Obj', pillar: 'COST_REDUCTION' });
    const krRes = await request(app).post(`/api/objectives/${objRes.body.id}/key-results`).send({ title: 'KR 1' });
    await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init 1' });
    const initRes = await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init 2' });
    await request(app).put(`/api/initiatives/${initRes.body.id}`).send({ progress: 80 });

    const res = await request(app).get(`/api/objectives/${objRes.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(objRes.body.id);
    expect(res.body.keyResults).toHaveLength(1);
    expect(res.body.keyResults[0].progress).toBe(40); // avg(0, 80)
    expect(res.body.progress).toBe(40);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/objectives/${fakeId}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('ObjectiveNotFoundError');
  });
});

// ==================== US6: UPDATE/DELETE ====================
describe('PUT /api/objectives/:id', () => {
  let objectiveId;

  beforeEach(async () => {
    const res = await request(app).post('/api/objectives').send({ title: 'Original', pillar: 'COST_REDUCTION' });
    objectiveId = res.body.id;
  });

  test('returns 200 with updated data', async () => {
    const res = await request(app).put(`/api/objectives/${objectiveId}`).send({ title: 'Updated', pillar: 'INNOVATION' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated');
    expect(res.body.pillar).toBe('INNOVATION');
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).put(`/api/objectives/${fakeId}`).send({ title: 'Test' });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('ObjectiveNotFoundError');
  });

  test('returns 400 for empty title', async () => {
    const res = await request(app).put(`/api/objectives/${objectiveId}`).send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  // ==================== US2: DESCRIPTION UPDATE ====================
  test('updates description on existing objective', async () => {
    const created = await request(app).post('/api/objectives').send({
      title: 'With Desc', pillar: 'INNOVATION', description: 'Original desc',
    });
    const res = await request(app).put(`/api/objectives/${created.body.id}`).send({ description: 'Updated desc' });
    expect(res.status).toBe(200);
    expect(res.body.description).toBe('Updated desc');
    expect(res.body.title).toBe('With Desc');
  });

  test('adds description to objective that had none', async () => {
    const res = await request(app).put(`/api/objectives/${objectiveId}`).send({ description: 'New desc' });
    expect(res.status).toBe(200);
    expect(res.body.description).toBe('New desc');
  });

  test('removes description by sending empty string', async () => {
    const created = await request(app).post('/api/objectives').send({
      title: 'Has Desc', pillar: 'COST_REDUCTION', description: 'To remove',
    });
    const res = await request(app).put(`/api/objectives/${created.body.id}`).send({ description: '' });
    expect(res.status).toBe(200);
    expect(res.body.description).toBeUndefined();
  });

  test('keeps other fields when only updating description', async () => {
    const res = await request(app).put(`/api/objectives/${objectiveId}`).send({ description: 'Just desc' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Original');
    expect(res.body.pillar).toBe('COST_REDUCTION');
    expect(res.body.description).toBe('Just desc');
  });
});

describe('DELETE /api/objectives/:id', () => {
  test('returns 204 on successful delete', async () => {
    const objRes = await request(app).post('/api/objectives').send({ title: 'To Delete', pillar: 'COST_REDUCTION' });
    const res = await request(app).delete(`/api/objectives/${objRes.body.id}`);
    expect(res.status).toBe(204);

    const getRes = await request(app).get(`/api/objectives/${objRes.body.id}`);
    expect(getRes.status).toBe(404);
  });

  test('cascade deletes key results and initiatives', async () => {
    const objRes = await request(app).post('/api/objectives').send({ title: 'Obj', pillar: 'COST_REDUCTION' });
    const krRes = await request(app).post(`/api/objectives/${objRes.body.id}/key-results`).send({ title: 'KR' });
    await request(app).post(`/api/key-results/${krRes.body.id}/initiatives`).send({ title: 'Init' });

    const res = await request(app).delete(`/api/objectives/${objRes.body.id}`);
    expect(res.status).toBe(204);

    // Verify key result is gone
    const krGet = await request(app).get(`/api/key-results/${krRes.body.id}`);
    expect(krGet.status).toBe(404);
  });

  test('returns 404 for non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).delete(`/api/objectives/${fakeId}`);
    expect(res.status).toBe(404);
  });
});
