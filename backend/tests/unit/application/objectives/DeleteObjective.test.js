const DeleteObjective = require('../../../../src/application/use-cases/objectives/DeleteObjective');
const { ObjectiveNotFoundError } = require('../../../../src/domain/errors');

describe('DeleteObjective Use Case', () => {
  let useCase;
  let mockObjectiveRepo;
  let mockKeyResultRepo;
  let mockInitiativeRepo;

  beforeEach(() => {
    mockObjectiveRepo = {
      findById: jest.fn(),
      delete: jest.fn(),
    };
    mockKeyResultRepo = {
      findByObjectiveId: jest.fn(),
      deleteByObjectiveId: jest.fn(),
    };
    mockInitiativeRepo = {
      deleteByKeyResultId: jest.fn(),
    };
    useCase = new DeleteObjective(mockObjectiveRepo, mockKeyResultRepo, mockInitiativeRepo);
  });

  test('successfully deletes objective', async () => {
    mockObjectiveRepo.findById.mockResolvedValue({ id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' });
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([]);
    mockObjectiveRepo.delete.mockResolvedValue();
    mockKeyResultRepo.deleteByObjectiveId.mockResolvedValue();

    await useCase.execute('obj1');
    expect(mockObjectiveRepo.delete).toHaveBeenCalledWith('obj1');
  });

  test('cascade deletes key results and initiatives', async () => {
    mockObjectiveRepo.findById.mockResolvedValue({ id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' });
    mockKeyResultRepo.findByObjectiveId.mockResolvedValue([
      { id: 'kr1', title: 'KR 1', objectiveId: 'obj1' },
      { id: 'kr2', title: 'KR 2', objectiveId: 'obj1' },
    ]);
    mockInitiativeRepo.deleteByKeyResultId.mockResolvedValue();
    mockKeyResultRepo.deleteByObjectiveId.mockResolvedValue();
    mockObjectiveRepo.delete.mockResolvedValue();

    await useCase.execute('obj1');

    // Should delete initiatives for each key result
    expect(mockInitiativeRepo.deleteByKeyResultId).toHaveBeenCalledWith('kr1');
    expect(mockInitiativeRepo.deleteByKeyResultId).toHaveBeenCalledWith('kr2');
    expect(mockKeyResultRepo.deleteByObjectiveId).toHaveBeenCalledWith('obj1');
    expect(mockObjectiveRepo.delete).toHaveBeenCalledWith('obj1');
  });

  test('throws ObjectiveNotFoundError for invalid id', async () => {
    mockObjectiveRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid')).rejects.toThrow(ObjectiveNotFoundError);
  });
});
