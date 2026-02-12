const CreateObjective = require('../../../../src/application/use-cases/objectives/CreateObjective');
const { ValidationError } = require('../../../../src/domain/errors');

describe('CreateObjective Use Case', () => {
  let useCase;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn((data) => Promise.resolve({ id: 'obj1', ...data, createdAt: new Date(), updatedAt: new Date() })),
    };
    useCase = new CreateObjective(mockRepository);
  });

  test('creates objective with valid title and pillar', async () => {
    const result = await useCase.execute({ title: 'Reduzir custos', pillar: 'COST_REDUCTION' });
    expect(result.id).toBe('obj1');
    expect(result.title).toBe('Reduzir custos');
    expect(result.pillar).toBe('COST_REDUCTION');
    expect(mockRepository.create).toHaveBeenCalledWith({ title: 'Reduzir custos', pillar: 'COST_REDUCTION', description: null });
  });

  test('throws ValidationError for missing title', async () => {
    await expect(useCase.execute({ pillar: 'COST_REDUCTION' })).rejects.toThrow(ValidationError);
  });

  test('throws ValidationError for invalid pillar', async () => {
    await expect(useCase.execute({ title: 'Test', pillar: 'INVALID' })).rejects.toThrow(ValidationError);
  });

  test('trims title before saving', async () => {
    await useCase.execute({ title: '  Título  ', pillar: 'INNOVATION' });
    expect(mockRepository.create).toHaveBeenCalledWith({ title: 'Título', pillar: 'INNOVATION', description: null });
  });
});
