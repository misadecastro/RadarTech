const GetEvaluation = require('../../../src/application/use-cases/GetEvaluation');
const { EvaluationNotFoundError } = require('../../../src/domain/errors');

describe('GetEvaluation', () => {
  let mockRepo;
  let useCase;

  beforeEach(() => {
    mockRepo = { findById: jest.fn() };
    useCase = new GetEvaluation(mockRepo);
  });

  test('returns evaluation by valid id', async () => {
    const evaluation = { id: '123', month: 1, year: 2026 };
    mockRepo.findById.mockResolvedValue(evaluation);

    const result = await useCase.execute('123');

    expect(result).toEqual(evaluation);
    expect(mockRepo.findById).toHaveBeenCalledWith('123');
  });

  test('throws EvaluationNotFoundError for invalid id', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('nonexistent')).rejects.toThrow(EvaluationNotFoundError);
  });
});
