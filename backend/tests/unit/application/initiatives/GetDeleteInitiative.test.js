const GetInitiative = require('../../../../src/application/use-cases/initiatives/GetInitiative');
const DeleteInitiative = require('../../../../src/application/use-cases/initiatives/DeleteInitiative');
const { InitiativeNotFoundError } = require('../../../../src/domain/errors');

describe('GetInitiative Use Case', () => {
  let useCase;
  let mockInitiativeRepo;

  beforeEach(() => {
    mockInitiativeRepo = {
      findById: jest.fn(),
    };
    useCase = new GetInitiative(mockInitiativeRepo);
  });

  test('returns initiative by id', async () => {
    const initiative = { id: 'init1', title: 'Init', keyResultId: 'kr1', status: 'IN_PROGRESS', progress: 50 };
    mockInitiativeRepo.findById.mockResolvedValue(initiative);

    const result = await useCase.execute('init1');
    expect(result).toEqual(initiative);
    expect(mockInitiativeRepo.findById).toHaveBeenCalledWith('init1');
  });

  test('throws InitiativeNotFoundError for invalid id', async () => {
    mockInitiativeRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(InitiativeNotFoundError);
  });
});

describe('DeleteInitiative Use Case', () => {
  let useCase;
  let mockInitiativeRepo;

  beforeEach(() => {
    mockInitiativeRepo = {
      findById: jest.fn(),
      delete: jest.fn(),
    };
    useCase = new DeleteInitiative(mockInitiativeRepo);
  });

  test('successfully deletes initiative', async () => {
    mockInitiativeRepo.findById.mockResolvedValue({ id: 'init1', title: 'Init', status: 'IN_PROGRESS' });
    mockInitiativeRepo.delete.mockResolvedValue();

    await useCase.execute('init1');
    expect(mockInitiativeRepo.delete).toHaveBeenCalledWith('init1');
  });

  test('throws InitiativeNotFoundError for invalid id', async () => {
    mockInitiativeRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(InitiativeNotFoundError);
  });
});
