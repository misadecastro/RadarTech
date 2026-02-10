const ListEvaluations = require('../../../src/application/use-cases/ListEvaluations');

describe('ListEvaluations', () => {
  let mockRepo;
  let useCase;

  beforeEach(() => {
    mockRepo = { findAll: jest.fn() };
    useCase = new ListEvaluations(mockRepo);
  });

  test('returns all evaluations with total count', async () => {
    const evaluations = [
      { id: '1', month: 2, year: 2026 },
      { id: '2', month: 1, year: 2026 },
    ];
    mockRepo.findAll.mockResolvedValue(evaluations);

    const result = await useCase.execute();

    expect(result.data).toEqual(evaluations);
    expect(result.total).toBe(2);
  });

  test('returns empty array when no evaluations exist', async () => {
    mockRepo.findAll.mockResolvedValue([]);

    const result = await useCase.execute();

    expect(result.data).toEqual([]);
    expect(result.total).toBe(0);
  });
});
