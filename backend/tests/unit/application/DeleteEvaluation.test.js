const DeleteEvaluation = require('../../../src/application/use-cases/DeleteEvaluation');
const { EvaluationNotFoundError } = require('../../../src/domain/errors');

describe('DeleteEvaluation', () => {
  let mockRepo;
  let useCase;

  beforeEach(() => {
    mockRepo = {
      findById: jest.fn(),
      delete: jest.fn(),
    };
    useCase = new DeleteEvaluation(mockRepo);
  });

  test('deletes evaluation successfully', async () => {
    mockRepo.findById.mockResolvedValue({ id: '123', month: 1, year: 2026 });
    mockRepo.delete.mockResolvedValue();

    await useCase.execute('123');

    expect(mockRepo.delete).toHaveBeenCalledWith('123');
  });

  test('throws EvaluationNotFoundError for non-existent id', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('nonexistent')).rejects.toThrow(EvaluationNotFoundError);
  });
});
