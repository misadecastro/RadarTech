const ListKeyResults = require('../../../../src/application/use-cases/key-results/ListKeyResults');
const { ObjectiveNotFoundError } = require('../../../../src/domain/errors');

describe('ListKeyResults Use Case', () => {
  let useCase;
  let mockKeyResultRepo;
  let mockObjectiveRepo;

  beforeEach(() => {
    mockKeyResultRepo = {
      findByObjectiveId: jest.fn(),
    };
    mockObjectiveRepo = {
      findById: jest.fn((id) => Promise.resolve({ id, title: 'Obj', pillar: 'COST_REDUCTION' })),
    };
    useCase = new ListKeyResults(mockKeyResultRepo, mockObjectiveRepo);
  });

  test('returns key results for an objective', async () => {
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([
      { id: 'kr1', title: 'KR 1', objectiveId: 'obj1' },
      { id: 'kr2', title: 'KR 2', objectiveId: 'obj1' },
    ]);

    const result = await useCase.execute('obj1');
    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(mockObjectiveRepo.findById).toHaveBeenCalledWith('obj1');
  });

  test('returns empty array when none exist', async () => {
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([]);
    const result = await useCase.execute('obj1');
    expect(result.data).toEqual([]);
    expect(result.total).toBe(0);
  });

  test('throws ObjectiveNotFoundError for invalid objectiveId', async () => {
    mockObjectiveRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(ObjectiveNotFoundError);
  });
});
