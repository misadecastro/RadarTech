const GetObjective = require('../../../../src/application/use-cases/objectives/GetObjective');
const { ObjectiveNotFoundError } = require('../../../../src/domain/errors');

describe('GetObjective Use Case', () => {
  let useCase;
  let mockObjectiveRepo;
  let mockKeyResultRepo;
  let mockInitiativeRepo;

  beforeEach(() => {
    mockObjectiveRepo = {
      findById: jest.fn(),
    };
    mockKeyResultRepo = {
      findByObjectiveId: jest.fn(),
    };
    mockInitiativeRepo = {
      findByKeyResultId: jest.fn(),
    };
    useCase = new GetObjective(mockObjectiveRepo, mockKeyResultRepo, mockInitiativeRepo);
  });

  test('returns objective with computed progress from key results', async () => {
    mockObjectiveRepo.findById.mockResolvedValue({ id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' });
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([
      { id: 'kr1', title: 'KR 1', objectiveId: 'obj1' },
      { id: 'kr2', title: 'KR 2', objectiveId: 'obj1' },
    ]);
    mockInitiativeRepo.findByKeyResultId
      .mockResolvedValueOnce([
        { id: 'i1', progress: 50, status: 'IN_PROGRESS' },
        { id: 'i2', progress: 100, status: 'COMPLETED' },
      ])
      .mockResolvedValueOnce([
        { id: 'i3', progress: 30, status: 'IN_PROGRESS' },
      ]);

    const result = await useCase.execute('obj1');
    expect(result.id).toBe('obj1');
    expect(result.keyResults).toHaveLength(2);
    // KR1: avg(50, 100) = 75
    expect(result.keyResults[0].progress).toBe(75);
    // KR2: avg(30) = 30
    expect(result.keyResults[1].progress).toBe(30);
    // Objective: avg(75, 30) = 52.5 → 53 (rounded)
    expect(result.progress).toBe(53);
  });

  test('returns 0% when no key results', async () => {
    mockObjectiveRepo.findById.mockResolvedValue({ id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' });
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([]);

    const result = await useCase.execute('obj1');
    expect(result.progress).toBe(0);
    expect(result.keyResults).toEqual([]);
  });

  test('throws ObjectiveNotFoundError for invalid id', async () => {
    mockObjectiveRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(ObjectiveNotFoundError);
  });

  test('returns 0% for key result with no initiatives', async () => {
    mockObjectiveRepo.findById.mockResolvedValue({ id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' });
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([
      { id: 'kr1', title: 'KR 1', objectiveId: 'obj1' },
    ]);
    mockInitiativeRepo.findByKeyResultId.mockResolvedValue([]);

    const result = await useCase.execute('obj1');
    expect(result.keyResults[0].progress).toBe(0);
    expect(result.progress).toBe(0);
  });
});
