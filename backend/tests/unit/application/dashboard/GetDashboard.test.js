const GetDashboard = require('../../../../src/application/use-cases/dashboard/GetDashboard');

describe('GetDashboard Use Case', () => {
  let useCase;
  let mockEvalRepo;
  let mockObjRepo;
  let mockKrRepo;
  let mockInitRepo;

  beforeEach(() => {
    mockEvalRepo = { findAll: jest.fn() };
    mockObjRepo = { findAll: jest.fn() };
    mockKrRepo = { findByObjectiveId: jest.fn() };
    mockInitRepo = { findByKeyResultId: jest.fn() };
    useCase = new GetDashboard(mockEvalRepo, mockObjRepo, mockKrRepo, mockInitRepo);
  });

  describe('evaluationSummary', () => {
    test('returns latest evaluation with ratings', async () => {
      mockEvalRepo.findAll.mockResolvedValue([
        { id: '1', month: 1, year: 2026, costReductionScore: 5, peopleCareScore: 6, innovationScore: 4 },
        { id: '2', month: 3, year: 2026, costReductionScore: 8, peopleCareScore: 9, innovationScore: 7 },
        { id: '3', month: 2, year: 2026, costReductionScore: 6, peopleCareScore: 7, innovationScore: 5 },
      ]);
      mockObjRepo.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.evaluationSummary.total).toBe(3);
      expect(result.evaluationSummary.latest.month).toBe(3);
      expect(result.evaluationSummary.latest.year).toBe(2026);
      expect(result.evaluationSummary.latest.ratings.costReduction.rating).toBe('ABOVE_EXPECTED');
      expect(result.evaluationSummary.latest.ratings.peopleCare.rating).toBe('ABOVE_EXPECTED');
      expect(result.evaluationSummary.latest.ratings.innovation.rating).toBe('WITHIN_EXPECTED');
    });

    test('returns averages rounded to 1 decimal', async () => {
      mockEvalRepo.findAll.mockResolvedValue([
        { id: '1', month: 1, year: 2026, costReductionScore: 5, peopleCareScore: 6, innovationScore: 4 },
        { id: '2', month: 2, year: 2026, costReductionScore: 6, peopleCareScore: 7, innovationScore: 5 },
        { id: '3', month: 3, year: 2026, costReductionScore: 8, peopleCareScore: 9, innovationScore: 7 },
      ]);
      mockObjRepo.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      // (5+6+8)/3=6.333→6.3, (6+7+9)/3=7.333→7.3, (4+5+7)/3=5.333→5.3
      expect(result.evaluationSummary.averages.costReduction).toBe(6.3);
      expect(result.evaluationSummary.averages.peopleCare).toBe(7.3);
      expect(result.evaluationSummary.averages.innovation).toBe(5.3);
    });

    test('returns null latest and averages when no evaluations', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.evaluationSummary.total).toBe(0);
      expect(result.evaluationSummary.latest).toBeNull();
      expect(result.evaluationSummary.averages).toBeNull();
    });
  });

  describe('evolution', () => {
    test('returns evaluations sorted chronologically with labels', async () => {
      mockEvalRepo.findAll.mockResolvedValue([
        { id: '2', month: 3, year: 2026, costReductionScore: 8, peopleCareScore: 9, innovationScore: 7 },
        { id: '1', month: 1, year: 2026, costReductionScore: 5, peopleCareScore: 6, innovationScore: 4 },
      ]);
      mockObjRepo.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.evolution).toHaveLength(2);
      expect(result.evolution[0].month).toBe(1);
      expect(result.evolution[0].label).toBe('Jan/2026');
      expect(result.evolution[1].month).toBe(3);
      expect(result.evolution[1].label).toBe('Mar/2026');
    });

    test('returns empty array when no evaluations', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.evolution).toEqual([]);
    });

    test('sorts across years correctly', async () => {
      mockEvalRepo.findAll.mockResolvedValue([
        { id: '1', month: 11, year: 2025, costReductionScore: 5, peopleCareScore: 6, innovationScore: 4 },
        { id: '2', month: 2, year: 2026, costReductionScore: 8, peopleCareScore: 9, innovationScore: 7 },
      ]);
      mockObjRepo.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.evolution[0].label).toBe('Nov/2025');
      expect(result.evolution[1].label).toBe('Fev/2026');
    });
  });

  describe('okrIndicators', () => {
    test('returns overall progress and classification', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([
        { id: 'obj1', pillar: 'COST_REDUCTION' },
        { id: 'obj2', pillar: 'INNOVATION' },
      ]);
      // obj1: KR with initiatives at 80 → KR progress=80, obj progress=80
      mockKrRepo.findByObjectiveId
        .mockResolvedValueOnce([{ id: 'kr1' }])
        .mockResolvedValueOnce([{ id: 'kr2' }]);
      mockInitRepo.findByKeyResultId
        .mockResolvedValueOnce([{ progress: 80 }])
        .mockResolvedValueOnce([{ progress: 40 }]);

      const result = await useCase.execute();

      // obj1: 80, obj2: 40 → avg = 60
      expect(result.okrIndicators.overallProgress).toBe(60);
      expect(result.okrIndicators.progressClassification.level).toBe('MEDIUM');
    });

    test('returns progress by pillar', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([
        { id: 'obj1', pillar: 'COST_REDUCTION' },
        { id: 'obj2', pillar: 'COST_REDUCTION' },
        { id: 'obj3', pillar: 'INNOVATION' },
      ]);
      mockKrRepo.findByObjectiveId
        .mockResolvedValueOnce([{ id: 'kr1' }])
        .mockResolvedValueOnce([{ id: 'kr2' }])
        .mockResolvedValueOnce([{ id: 'kr3' }]);
      mockInitRepo.findByKeyResultId
        .mockResolvedValueOnce([{ progress: 80 }])
        .mockResolvedValueOnce([{ progress: 60 }])
        .mockResolvedValueOnce([{ progress: 30 }]);

      const result = await useCase.execute();

      const costPillar = result.okrIndicators.byPillar.find(p => p.pillar === 'COST_REDUCTION');
      const innovPillar = result.okrIndicators.byPillar.find(p => p.pillar === 'INNOVATION');

      // COST: obj1=80, obj2=60 → avg=70
      expect(costPillar.progress).toBe(70);
      expect(costPillar.classification.level).toBe('HIGH');
      expect(costPillar.objectiveCount).toBe(2);
      // INNOVATION: obj3=30 → avg=30
      expect(innovPillar.progress).toBe(30);
      expect(innovPillar.classification.level).toBe('LOW');
      expect(innovPillar.objectiveCount).toBe(1);
    });

    test('returns counters', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([
        { id: 'obj1', pillar: 'COST_REDUCTION' },
      ]);
      mockKrRepo.findByObjectiveId.mockResolvedValue([{ id: 'kr1' }, { id: 'kr2' }]);
      mockInitRepo.findByKeyResultId
        .mockResolvedValueOnce([{ progress: 50, status: 'IN_PROGRESS' }])
        .mockResolvedValueOnce([{ progress: 100, status: 'COMPLETED' }, { progress: 0, status: 'CANCELLED' }]);

      const result = await useCase.execute();

      expect(result.okrIndicators.counters.objectives).toBe(1);
      expect(result.okrIndicators.counters.keyResults).toBe(2);
      expect(result.okrIndicators.counters.initiatives).toBe(3);
    });

    test('returns initiative distribution', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([{ id: 'obj1', pillar: 'COST_REDUCTION' }]);
      mockKrRepo.findByObjectiveId.mockResolvedValue([{ id: 'kr1' }]);
      mockInitRepo.findByKeyResultId.mockResolvedValue([
        { progress: 50, status: 'IN_PROGRESS' },
        { progress: 100, status: 'COMPLETED' },
        { progress: 100, status: 'COMPLETED' },
        { progress: 0, status: 'CANCELLED' },
      ]);

      const result = await useCase.execute();

      expect(result.okrIndicators.initiativeDistribution.inProgress.count).toBe(1);
      expect(result.okrIndicators.initiativeDistribution.completed.count).toBe(2);
      expect(result.okrIndicators.initiativeDistribution.cancelled.count).toBe(1);
      expect(result.okrIndicators.initiativeDistribution.inProgress.percentage).toBe(25);
      expect(result.okrIndicators.initiativeDistribution.completed.percentage).toBe(50);
      expect(result.okrIndicators.initiativeDistribution.cancelled.percentage).toBe(25);
    });

    test('returns zero indicators when no objectives', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.okrIndicators.overallProgress).toBe(0);
      expect(result.okrIndicators.byPillar).toEqual([]);
      expect(result.okrIndicators.counters.objectives).toBe(0);
      expect(result.okrIndicators.counters.keyResults).toBe(0);
      expect(result.okrIndicators.counters.initiatives).toBe(0);
      expect(result.okrIndicators.initiativeDistribution.inProgress.count).toBe(0);
    });

    test('handles objectives with no key results', async () => {
      mockEvalRepo.findAll.mockResolvedValue([]);
      mockObjRepo.findAll.mockResolvedValue([{ id: 'obj1', pillar: 'INNOVATION' }]);
      mockKrRepo.findByObjectiveId.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.okrIndicators.overallProgress).toBe(0);
      expect(result.okrIndicators.byPillar[0].progress).toBe(0);
    });
  });
});
