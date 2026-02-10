const UpdateEvaluation = require('../../../src/application/use-cases/UpdateEvaluation');
const { EvaluationNotFoundError, DuplicateCompetencyError } = require('../../../src/domain/errors');

describe('UpdateEvaluation', () => {
  let mockRepo;
  let useCase;

  beforeEach(() => {
    mockRepo = {
      findById: jest.fn(),
      findByCompetency: jest.fn(),
      update: jest.fn(),
    };
    useCase = new UpdateEvaluation(mockRepo);
  });

  const existing = { id: '123', month: 3, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5 };

  test('updates evaluation with valid data', async () => {
    const updateData = { month: 3, year: 2026, costReductionScore: 9, peopleCareScore: 7, innovationScore: 8 };
    mockRepo.findById.mockResolvedValue(existing);
    mockRepo.update.mockResolvedValue({ ...existing, ...updateData });

    const result = await useCase.execute('123', updateData);

    expect(mockRepo.update).toHaveBeenCalled();
    expect(result.costReductionScore).toBe(9);
  });

  test('throws EvaluationNotFoundError for non-existent id', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('nonexistent', { month: 3, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5 }))
      .rejects.toThrow(EvaluationNotFoundError);
  });

  test('throws DuplicateCompetencyError when changing competency to existing one', async () => {
    mockRepo.findById.mockResolvedValue(existing);
    mockRepo.findByCompetency.mockResolvedValue({ id: 'other', month: 4, year: 2026 });

    await expect(useCase.execute('123', { month: 4, year: 2026, costReductionScore: 5, peopleCareScore: 5, innovationScore: 5 }))
      .rejects.toThrow(DuplicateCompetencyError);
  });

  test('allows update when competency unchanged', async () => {
    mockRepo.findById.mockResolvedValue(existing);
    mockRepo.update.mockResolvedValue({ ...existing, costReductionScore: 8 });

    const result = await useCase.execute('123', { month: 3, year: 2026, costReductionScore: 8, peopleCareScore: 5, innovationScore: 5 });

    expect(mockRepo.findByCompetency).not.toHaveBeenCalled();
    expect(result.costReductionScore).toBe(8);
  });
});
