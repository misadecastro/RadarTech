const GetKeyResult = require('../../../../src/application/use-cases/key-results/GetKeyResult');
const { KeyResultNotFoundError } = require('../../../../src/domain/errors');

describe('GetKeyResult Use Case', () => {
  let useCase;
  let mockKeyResultRepo;
  let mockInitiativeRepo;

  beforeEach(() => {
    mockKeyResultRepo = {
      findById: jest.fn(),
    };
    mockInitiativeRepo = {
      findByKeyResultId: jest.fn(),
    };
    useCase = new GetKeyResult(mockKeyResultRepo, mockInitiativeRepo);
  });

  test('returns key result with computed progress from initiatives', async () => {
    mockKeyResultRepo.findById.mockResolvedValue({ id: 'kr1', title: 'KR', objectiveId: 'obj1' });
    mockInitiativeRepo.findByKeyResultId.mockResolvedValue([
      { id: 'i1', progress: 50, status: 'IN_PROGRESS' },
      { id: 'i2', progress: 100, status: 'COMPLETED' },
    ]);

    const result = await useCase.execute('kr1');
    expect(result.id).toBe('kr1');
    expect(result.initiatives).toHaveLength(2);
    expect(result.progress).toBe(75); // avg(50, 100)
  });

  test('returns 0% when no initiatives', async () => {
    mockKeyResultRepo.findById.mockResolvedValue({ id: 'kr1', title: 'KR', objectiveId: 'obj1' });
    mockInitiativeRepo.findByKeyResultId.mockResolvedValue([]);

    const result = await useCase.execute('kr1');
    expect(result.progress).toBe(0);
    expect(result.initiatives).toEqual([]);
  });

  test('throws KeyResultNotFoundError for invalid id', async () => {
    mockKeyResultRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(KeyResultNotFoundError);
  });
});
