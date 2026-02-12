const DeleteKeyResult = require('../../../../src/application/use-cases/key-results/DeleteKeyResult');
const { KeyResultNotFoundError } = require('../../../../src/domain/errors');

describe('DeleteKeyResult Use Case', () => {
  let useCase;
  let mockKeyResultRepo;
  let mockInitiativeRepo;

  beforeEach(() => {
    mockKeyResultRepo = {
      findById: jest.fn(),
      delete: jest.fn(),
    };
    mockInitiativeRepo = {
      deleteByKeyResultId: jest.fn(),
    };
    useCase = new DeleteKeyResult(mockKeyResultRepo, mockInitiativeRepo);
  });

  test('successfully deletes key result', async () => {
    mockKeyResultRepo.findById.mockResolvedValue({ id: 'kr1', title: 'KR', objectiveId: 'obj1' });
    mockInitiativeRepo.deleteByKeyResultId.mockResolvedValue();
    mockKeyResultRepo.delete.mockResolvedValue();

    await useCase.execute('kr1');
    expect(mockInitiativeRepo.deleteByKeyResultId).toHaveBeenCalledWith('kr1');
    expect(mockKeyResultRepo.delete).toHaveBeenCalledWith('kr1');
  });

  test('cascade deletes initiatives before key result', async () => {
    mockKeyResultRepo.findById.mockResolvedValue({ id: 'kr1', title: 'KR', objectiveId: 'obj1' });
    mockInitiativeRepo.deleteByKeyResultId.mockResolvedValue();
    mockKeyResultRepo.delete.mockResolvedValue();

    await useCase.execute('kr1');

    // Verify initiatives are deleted before key result
    const deleteKRCallOrder = mockKeyResultRepo.delete.mock.invocationCallOrder[0];
    const deleteInitCallOrder = mockInitiativeRepo.deleteByKeyResultId.mock.invocationCallOrder[0];
    expect(deleteInitCallOrder).toBeLessThan(deleteKRCallOrder);
  });

  test('throws KeyResultNotFoundError for invalid id', async () => {
    mockKeyResultRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(KeyResultNotFoundError);
  });
});
