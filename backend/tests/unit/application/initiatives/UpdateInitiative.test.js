const UpdateInitiative = require('../../../../src/application/use-cases/initiatives/UpdateInitiative');
const { ValidationError, InitiativeNotFoundError } = require('../../../../src/domain/errors');

describe('UpdateInitiative Use Case', () => {
  let useCase;
  let mockRepo;

  beforeEach(() => {
    mockRepo = {
      findById: jest.fn(() => Promise.resolve({
        id: 'i1', title: 'Init', keyResultId: 'kr1', status: 'IN_PROGRESS', progress: 30,
      })),
      update: jest.fn((id, data) => Promise.resolve({ id, ...data, createdAt: new Date(), updatedAt: new Date() })),
    };
    useCase = new UpdateInitiative(mockRepo);
  });

  test('updates progress successfully', async () => {
    const result = await useCase.execute('i1', { progress: 60 });
    expect(result.progress).toBe(60);
    expect(mockRepo.update).toHaveBeenCalled();
  });

  test('status change to COMPLETED sets progress to 100', async () => {
    const result = await useCase.execute('i1', { status: 'COMPLETED' });
    expect(result.progress).toBe(100);
    expect(result.status).toBe('COMPLETED');
  });

  test('status COMPLETED blocks manual progress edit', async () => {
    mockRepo.findById.mockResolvedValue({
      id: 'i1', title: 'Init', keyResultId: 'kr1', status: 'COMPLETED', progress: 100,
    });
    await expect(useCase.execute('i1', { progress: 50 })).rejects.toThrow(ValidationError);
  });

  test('status CANCELLED preserves progress', async () => {
    const result = await useCase.execute('i1', { status: 'CANCELLED' });
    expect(result.progress).toBe(30);
    expect(result.status).toBe('CANCELLED');
  });

  test('reactivation from COMPLETED to IN_PROGRESS allows progress editing', async () => {
    mockRepo.findById.mockResolvedValue({
      id: 'i1', title: 'Init', keyResultId: 'kr1', status: 'COMPLETED', progress: 100,
    });
    const result = await useCase.execute('i1', { status: 'IN_PROGRESS', progress: 60 });
    expect(result.status).toBe('IN_PROGRESS');
    expect(result.progress).toBe(60);
  });

  test('throws InitiativeNotFoundError for invalid id', async () => {
    mockRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid', { progress: 50 })).rejects.toThrow(InitiativeNotFoundError);
  });

  test('throws ValidationError for progress out of range', async () => {
    await expect(useCase.execute('i1', { progress: 150 })).rejects.toThrow(ValidationError);
  });
});
