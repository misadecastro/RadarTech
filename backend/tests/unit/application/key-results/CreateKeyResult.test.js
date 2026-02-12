const CreateKeyResult = require('../../../../src/application/use-cases/key-results/CreateKeyResult');
const { ValidationError, ObjectiveNotFoundError } = require('../../../../src/domain/errors');

describe('CreateKeyResult Use Case', () => {
  let useCase;
  let mockKeyResultRepo;
  let mockObjectiveRepo;

  beforeEach(() => {
    mockKeyResultRepo = {
      create: jest.fn((data) => Promise.resolve({ id: 'kr1', ...data, createdAt: new Date(), updatedAt: new Date() })),
    };
    mockObjectiveRepo = {
      findById: jest.fn((id) => Promise.resolve({ id, title: 'Obj', pillar: 'COST_REDUCTION' })),
    };
    useCase = new CreateKeyResult(mockKeyResultRepo, mockObjectiveRepo);
  });

  test('creates key result with valid title and objectiveId', async () => {
    const result = await useCase.execute('obj1', { title: 'Migrar 3 serviços' });
    expect(result.id).toBe('kr1');
    expect(result.title).toBe('Migrar 3 serviços');
    expect(result.objectiveId).toBe('obj1');
    expect(mockObjectiveRepo.findById).toHaveBeenCalledWith('obj1');
    expect(mockKeyResultRepo.create).toHaveBeenCalled();
  });

  test('throws ValidationError for missing title', async () => {
    await expect(useCase.execute('obj1', {})).rejects.toThrow(ValidationError);
  });

  test('throws ObjectiveNotFoundError for invalid objectiveId', async () => {
    mockObjectiveRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid', { title: 'Test' })).rejects.toThrow(ObjectiveNotFoundError);
  });

  test('trims title before saving', async () => {
    await useCase.execute('obj1', { title: '  Título  ' });
    expect(mockKeyResultRepo.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Título' }));
  });
});
