const ListObjectives = require('../../../../src/application/use-cases/objectives/ListObjectives');

describe('ListObjectives Use Case', () => {
  let useCase;
  let mockObjectiveRepo;
  let mockKeyResultRepo;
  let mockInitiativeRepo;

  beforeEach(() => {
    mockObjectiveRepo = {
      findAll: jest.fn(),
    };
    mockKeyResultRepo = {
      findByObjectiveId: jest.fn(),
    };
    mockInitiativeRepo = {
      findByKeyResultId: jest.fn(),
    };
    useCase = new ListObjectives(mockObjectiveRepo, mockKeyResultRepo, mockInitiativeRepo);
  });

  test('returns all objectives with data and total', async () => {
    mockObjectiveRepo.findAll.mockResolvedValue([
      { id: '1', title: 'Obj 1', pillar: 'COST_REDUCTION' },
      { id: '2', title: 'Obj 2', pillar: 'INNOVATION' },
    ]);
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([]);

    const result = await useCase.execute();
    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(2);
  });

  test('returns empty array when none exist', async () => {
    mockObjectiveRepo.findAll.mockResolvedValue([]);

    const result = await useCase.execute();
    expect(result.data).toEqual([]);
    expect(result.total).toBe(0);
  });

  test('returns computed progress for each objective', async () => {
    mockObjectiveRepo.findAll.mockResolvedValue([
      { id: 'obj1', title: 'Obj 1', pillar: 'COST_REDUCTION' },
    ]);
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([
      { id: 'kr1', title: 'KR 1' },
      { id: 'kr2', title: 'KR 2' },
    ]);
    mockInitiativeRepo.findByKeyResultId
      .mockResolvedValueOnce([
        { progress: 50 },
        { progress: 100 },
      ])
      .mockResolvedValueOnce([
        { progress: 30 },
      ]);

    const result = await useCase.execute();
    // KR1: avg(50, 100) = 75, KR2: avg(30) = 30
    // Objective: avg(75, 30) = 52.5 → 53
    expect(result.data[0].progress).toBe(53);
  });

  test('returns 0 progress when objective has no key results', async () => {
    mockObjectiveRepo.findAll.mockResolvedValue([
      { id: 'obj1', title: 'Obj', pillar: 'INNOVATION' },
    ]);
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([]);

    const result = await useCase.execute();
    expect(result.data[0].progress).toBe(0);
  });

  test('returns 0 progress when key results have no initiatives', async () => {
    mockObjectiveRepo.findAll.mockResolvedValue([
      { id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' },
    ]);
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([
      { id: 'kr1', title: 'KR 1' },
    ]);
    mockInitiativeRepo.findByKeyResultId.mockResolvedValue([]);

    const result = await useCase.execute();
    expect(result.data[0].progress).toBe(0);
  });
});
