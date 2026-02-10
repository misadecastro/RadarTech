const CreateEvaluation = require('../../../src/application/use-cases/CreateEvaluation');
const { ValidationError, DuplicateCompetencyError } = require('../../../src/domain/errors');

function createMockRepository() {
  return {
    create: jest.fn(),
    findByCompetency: jest.fn(),
  };
}

describe('CreateEvaluation', () => {
  let mockRepo;
  let useCase;

  beforeEach(() => {
    mockRepo = createMockRepository();
    useCase = new CreateEvaluation(mockRepo);
  });

  test('creates evaluation with valid data', async () => {
    const input = {
      month: 1, year: 2026,
      costReductionScore: 8, peopleCareScore: 6, innovationScore: 3,
      positivePoints: 'Great work', negativePoints: 'Needs docs',
    };
    mockRepo.findByCompetency.mockResolvedValue(null);
    mockRepo.create.mockResolvedValue({ id: '123', ...input, createdAt: new Date(), updatedAt: new Date() });

    const result = await useCase.execute(input);

    expect(mockRepo.findByCompetency).toHaveBeenCalledWith(1, 2026);
    expect(mockRepo.create).toHaveBeenCalled();
    expect(result.id).toBe('123');
    expect(result.costReductionScore).toBe(8);
  });

  test('throws ValidationError for missing competency', async () => {
    const input = { costReductionScore: 5, peopleCareScore: 5, innovationScore: 5 };

    await expect(useCase.execute(input)).rejects.toThrow(ValidationError);
  });

  test('throws DuplicateCompetencyError when competency exists', async () => {
    const input = {
      month: 1, year: 2026,
      costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
    };
    mockRepo.findByCompetency.mockResolvedValue({ id: 'existing' });

    await expect(useCase.execute(input)).rejects.toThrow(DuplicateCompetencyError);
  });

  test('creates evaluation with default scores (0)', async () => {
    const input = { month: 3, year: 2026 };
    mockRepo.findByCompetency.mockResolvedValue(null);
    mockRepo.create.mockImplementation(async (data) => ({
      id: '456', ...data, createdAt: new Date(), updatedAt: new Date(),
    }));

    const result = await useCase.execute(input);

    expect(result.costReductionScore).toBe(0);
    expect(result.peopleCareScore).toBe(0);
    expect(result.innovationScore).toBe(0);
  });

  test('creates evaluation with empty text fields', async () => {
    const input = {
      month: 6, year: 2026,
      costReductionScore: 5, peopleCareScore: 5, innovationScore: 5,
      positivePoints: '', negativePoints: '',
    };
    mockRepo.findByCompetency.mockResolvedValue(null);
    mockRepo.create.mockImplementation(async (data) => ({
      id: '789', ...data, createdAt: new Date(), updatedAt: new Date(),
    }));

    const result = await useCase.execute(input);

    expect(result.positivePoints).toBe('');
    expect(result.negativePoints).toBe('');
  });
});
