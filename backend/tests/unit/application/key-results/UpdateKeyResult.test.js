const UpdateKeyResult = require('../../../../src/application/use-cases/key-results/UpdateKeyResult');
const { KeyResultNotFoundError, ValidationError } = require('../../../../src/domain/errors');

describe('UpdateKeyResult Use Case', () => {
  let useCase;
  let mockKeyResultRepo;

  beforeEach(() => {
    mockKeyResultRepo = {
      findById: jest.fn(),
      update: jest.fn(),
    };
    useCase = new UpdateKeyResult(mockKeyResultRepo);
  });

  test('successfully updates title', async () => {
    const existing = { id: 'kr1', title: 'Old Title', objectiveId: 'obj1' };
    mockKeyResultRepo.findById.mockResolvedValue(existing);
    mockKeyResultRepo.update.mockResolvedValue({ ...existing, title: 'New Title' });

    const result = await useCase.execute('kr1', { title: 'New Title' });
    expect(mockKeyResultRepo.update).toHaveBeenCalledWith('kr1', { title: 'New Title', objectiveId: 'obj1' });
    expect(result.title).toBe('New Title');
  });

  test('throws KeyResultNotFoundError for invalid id', async () => {
    mockKeyResultRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid', { title: 'Test' })).rejects.toThrow(KeyResultNotFoundError);
  });

  test('throws ValidationError for empty title', async () => {
    const existing = { id: 'kr1', title: 'KR', objectiveId: 'obj1' };
    mockKeyResultRepo.findById.mockResolvedValue(existing);
    await expect(useCase.execute('kr1', { title: '' })).rejects.toThrow(ValidationError);
  });
});
