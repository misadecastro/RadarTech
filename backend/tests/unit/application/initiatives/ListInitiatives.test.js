const ListInitiatives = require('../../../../src/application/use-cases/initiatives/ListInitiatives');
const { KeyResultNotFoundError } = require('../../../../src/domain/errors');

describe('ListInitiatives Use Case', () => {
  let useCase;
  let mockInitiativeRepo;
  let mockKeyResultRepo;

  beforeEach(() => {
    mockInitiativeRepo = {
      findByKeyResultId: jest.fn(),
    };
    mockKeyResultRepo = {
      findById: jest.fn((id) => Promise.resolve({ id, title: 'KR', objectiveId: 'obj1' })),
    };
    useCase = new ListInitiatives(mockInitiativeRepo, mockKeyResultRepo);
  });

  test('returns initiatives for a key result', async () => {
    mockInitiativeRepo.findByKeyResultId.mockResolvedValue([
      { id: 'i1', title: 'Init 1', status: 'IN_PROGRESS', progress: 30 },
      { id: 'i2', title: 'Init 2', status: 'COMPLETED', progress: 100 },
    ]);
    const result = await useCase.execute('kr1');
    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(2);
  });

  test('returns empty array when none exist', async () => {
    mockInitiativeRepo.findByKeyResultId.mockResolvedValue([]);
    const result = await useCase.execute('kr1');
    expect(result.data).toEqual([]);
    expect(result.total).toBe(0);
  });

  test('throws KeyResultNotFoundError for invalid keyResultId', async () => {
    mockKeyResultRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(KeyResultNotFoundError);
  });
});
