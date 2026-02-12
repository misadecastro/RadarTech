const ListObjectives = require('../../../../src/application/use-cases/objectives/ListObjectives');

describe('ListObjectives Use Case', () => {
  let useCase;
  let mockRepository;

  beforeEach(() => {
    mockRepository = {
      findAll: jest.fn(),
    };
    useCase = new ListObjectives(mockRepository);
  });

  test('returns all objectives with data and total', async () => {
    mockRepository.findAll.mockResolvedValue([
      { id: '1', title: 'Obj 1', pillar: 'COST_REDUCTION' },
      { id: '2', title: 'Obj 2', pillar: 'INNOVATION' },
    ]);

    const result = await useCase.execute();
    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(2);
  });

  test('returns empty array when none exist', async () => {
    mockRepository.findAll.mockResolvedValue([]);

    const result = await useCase.execute();
    expect(result.data).toEqual([]);
    expect(result.total).toBe(0);
  });
});
