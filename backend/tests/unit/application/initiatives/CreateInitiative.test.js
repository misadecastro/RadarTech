const CreateInitiative = require('../../../../src/application/use-cases/initiatives/CreateInitiative');
const { ValidationError, KeyResultNotFoundError } = require('../../../../src/domain/errors');

describe('CreateInitiative Use Case', () => {
  let useCase;
  let mockInitiativeRepo;
  let mockKeyResultRepo;

  beforeEach(() => {
    mockInitiativeRepo = {
      create: jest.fn((data) => Promise.resolve({ id: 'init1', ...data, createdAt: new Date(), updatedAt: new Date() })),
    };
    mockKeyResultRepo = {
      findById: jest.fn((id) => Promise.resolve({ id, title: 'KR', objectiveId: 'obj1' })),
    };
    useCase = new CreateInitiative(mockInitiativeRepo, mockKeyResultRepo);
  });

  test('creates initiative with valid title and keyResultId', async () => {
    const result = await useCase.execute('kr1', { title: 'Migrar auth' });
    expect(result.id).toBe('init1');
    expect(result.title).toBe('Migrar auth');
    expect(result.keyResultId).toBe('kr1');
  });

  test('defaults status to IN_PROGRESS and progress to 0', async () => {
    const result = await useCase.execute('kr1', { title: 'Test' });
    expect(result.status).toBe('IN_PROGRESS');
    expect(result.progress).toBe(0);
  });

  test('throws ValidationError for missing title', async () => {
    await expect(useCase.execute('kr1', {})).rejects.toThrow(ValidationError);
  });

  test('throws KeyResultNotFoundError for invalid keyResultId', async () => {
    mockKeyResultRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid', { title: 'Test' })).rejects.toThrow(KeyResultNotFoundError);
  });
});
