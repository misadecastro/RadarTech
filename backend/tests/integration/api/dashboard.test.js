const mongoose = require('mongoose');
const request = require('supertest');
const createApp = require('../../../src/infrastructure/web/app');
const createEvaluationRoutes = require('../../../src/infrastructure/web/routes/evaluationRoutes');
const createObjectiveRoutes = require('../../../src/infrastructure/web/routes/objectiveRoutes');
const createKeyResultRoutes = require('../../../src/infrastructure/web/routes/keyResultRoutes');
const createInitiativeRoutes = require('../../../src/infrastructure/web/routes/initiativeRoutes');
const createDashboardRoutes = require('../../../src/infrastructure/web/routes/dashboardRoutes');
const EvaluationModel = require('../../../src/infrastructure/database/models/EvaluationModel');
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
  const dashboardRoutes = createDashboardRoutes();
  app = createApp({ evaluationRoutes, objectiveRoutes, keyResultRoutes, initiativeRoutes, dashboardRoutes });
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await InitiativeModel.deleteMany({});
  await KeyResultModel.deleteMany({});
  await ObjectiveModel.deleteMany({});
  await EvaluationModel.deleteMany({});
});

describe('GET /api/dashboard', () => {
  test('returns 200 with empty state when no data exists', async () => {
    const res = await request(app).get('/api/dashboard');

    expect(res.status).toBe(200);
    expect(res.body.evaluationSummary.total).toBe(0);
    expect(res.body.evaluationSummary.latest).toBeNull();
    expect(res.body.evaluationSummary.averages).toBeNull();
    expect(res.body.evolution).toEqual([]);
    expect(res.body.okrIndicators.overallProgress).toBe(0);
    expect(res.body.okrIndicators.byPillar).toEqual([]);
    expect(res.body.okrIndicators.counters.objectives).toBe(0);
  });

  test('returns evaluation summary with latest and averages', async () => {
    await EvaluationModel.create([
      { month: 1, year: 2026, costReductionScore: 5, peopleCareScore: 6, innovationScore: 4 },
      { month: 2, year: 2026, costReductionScore: 6, peopleCareScore: 7, innovationScore: 5 },
      { month: 3, year: 2026, costReductionScore: 8, peopleCareScore: 9, innovationScore: 7 },
    ]);

    const res = await request(app).get('/api/dashboard');

    expect(res.status).toBe(200);
    expect(res.body.evaluationSummary.total).toBe(3);
    expect(res.body.evaluationSummary.latest.month).toBe(3);
    expect(res.body.evaluationSummary.latest.year).toBe(2026);
    expect(res.body.evaluationSummary.latest.ratings.costReduction.rating).toBe('ABOVE_EXPECTED');
    expect(res.body.evaluationSummary.averages.costReduction).toBe(6.3);
    expect(res.body.evaluationSummary.averages.peopleCare).toBe(7.3);
    expect(res.body.evaluationSummary.averages.innovation).toBe(5.3);
  });

  test('returns evolution data sorted chronologically', async () => {
    await EvaluationModel.create([
      { month: 3, year: 2026, costReductionScore: 8, peopleCareScore: 9, innovationScore: 7 },
      { month: 1, year: 2026, costReductionScore: 5, peopleCareScore: 6, innovationScore: 4 },
    ]);

    const res = await request(app).get('/api/dashboard');

    expect(res.body.evolution).toHaveLength(2);
    expect(res.body.evolution[0].label).toBe('Jan/2026');
    expect(res.body.evolution[1].label).toBe('Mar/2026');
  });

  test('returns OKR indicators with correct progress', async () => {
    const obj = await ObjectiveModel.create({ title: 'Obj 1', pillar: 'COST_REDUCTION' });
    const kr = await KeyResultModel.create({ title: 'KR 1', objectiveId: obj._id });
    await InitiativeModel.create([
      { title: 'Init 1', keyResultId: kr._id, status: 'COMPLETED', progress: 100 },
      { title: 'Init 2', keyResultId: kr._id, status: 'IN_PROGRESS', progress: 60 },
    ]);

    const res = await request(app).get('/api/dashboard');

    // KR progress: avg(100, 60) = 80, Obj progress: 80
    expect(res.body.okrIndicators.overallProgress).toBe(80);
    expect(res.body.okrIndicators.progressClassification.level).toBe('HIGH');
    expect(res.body.okrIndicators.counters.objectives).toBe(1);
    expect(res.body.okrIndicators.counters.keyResults).toBe(1);
    expect(res.body.okrIndicators.counters.initiatives).toBe(2);
    expect(res.body.okrIndicators.initiativeDistribution.completed.count).toBe(1);
    expect(res.body.okrIndicators.initiativeDistribution.inProgress.count).toBe(1);
  });

  test('returns partial data (evaluations only, no objectives)', async () => {
    await EvaluationModel.create({ month: 1, year: 2026, costReductionScore: 7, peopleCareScore: 8, innovationScore: 6 });

    const res = await request(app).get('/api/dashboard');

    expect(res.body.evaluationSummary.total).toBe(1);
    expect(res.body.evaluationSummary.latest).not.toBeNull();
    expect(res.body.okrIndicators.overallProgress).toBe(0);
    expect(res.body.okrIndicators.counters.objectives).toBe(0);
  });

  test('returns partial data (objectives only, no evaluations)', async () => {
    const obj = await ObjectiveModel.create({ title: 'Obj', pillar: 'INNOVATION' });
    await KeyResultModel.create({ title: 'KR', objectiveId: obj._id });

    const res = await request(app).get('/api/dashboard');

    expect(res.body.evaluationSummary.total).toBe(0);
    expect(res.body.evaluationSummary.latest).toBeNull();
    expect(res.body.okrIndicators.counters.objectives).toBe(1);
    expect(res.body.okrIndicators.counters.keyResults).toBe(1);
  });

  test('returns byPillar progress grouped correctly', async () => {
    const obj1 = await ObjectiveModel.create({ title: 'Cost Obj', pillar: 'COST_REDUCTION' });
    const kr1 = await KeyResultModel.create({ title: 'KR 1', objectiveId: obj1._id });
    await InitiativeModel.create({ title: 'Init', keyResultId: kr1._id, progress: 70, status: 'IN_PROGRESS' });

    const obj2 = await ObjectiveModel.create({ title: 'Innov Obj', pillar: 'INNOVATION' });
    const kr2 = await KeyResultModel.create({ title: 'KR 2', objectiveId: obj2._id });
    await InitiativeModel.create({ title: 'Init 2', keyResultId: kr2._id, progress: 30, status: 'IN_PROGRESS' });

    const res = await request(app).get('/api/dashboard');

    const costPillar = res.body.okrIndicators.byPillar.find(p => p.pillar === 'COST_REDUCTION');
    const innovPillar = res.body.okrIndicators.byPillar.find(p => p.pillar === 'INNOVATION');

    expect(costPillar.progress).toBe(70);
    expect(costPillar.classification.level).toBe('HIGH');
    expect(innovPillar.progress).toBe(30);
    expect(innovPillar.classification.level).toBe('LOW');
  });
});
