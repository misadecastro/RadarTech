const UpdateObjective = require('../../../../src/application/use-cases/objectives/UpdateObjective');
const { ObjectiveNotFoundError, ValidationError } = require('../../../../src/domain/errors');

describe('UpdateObjective Use Case', () => {
  let useCase;
  let mockObjectiveRepo;

  beforeEach(() => {
    mockObjectiveRepo = {
      findById: jest.fn(),
      update: jest.fn(),
    };
    useCase = new UpdateObjective(mockObjectiveRepo);
  });

  test('successfully updates title', async () => {
    const existing = { id: 'obj1', title: 'Old Title', pillar: 'COST_REDUCTION' };
    mockObjectiveRepo.findById.mockResolvedValue(existing);
    mockObjectiveRepo.update.mockResolvedValue({ ...existing, title: 'New Title' });

    const result = await useCase.execute('obj1', { title: 'New Title' });
    expect(mockObjectiveRepo.update).toHaveBeenCalledWith('obj1', { title: 'New Title', pillar: 'COST_REDUCTION', description: null });
    expect(result.title).toBe('New Title');
  });

  test('successfully updates pillar', async () => {
    const existing = { id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' };
    mockObjectiveRepo.findById.mockResolvedValue(existing);
    mockObjectiveRepo.update.mockResolvedValue({ ...existing, pillar: 'INNOVATION' });

    const result = await useCase.execute('obj1', { pillar: 'INNOVATION' });
    expect(mockObjectiveRepo.update).toHaveBeenCalledWith('obj1', { title: 'Obj', pillar: 'INNOVATION', description: null });
    expect(result.pillar).toBe('INNOVATION');
  });

  test('throws ObjectiveNotFoundError for invalid id', async () => {
    mockObjectiveRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('invalid', { title: 'Test' })).rejects.toThrow(ObjectiveNotFoundError);
  });

  test('throws ValidationError for empty title', async () => {
    const existing = { id: 'obj1', title: 'Obj', pillar: 'COST_REDUCTION' };
    mockObjectiveRepo.findById.mockResolvedValue(existing);
    await expect(useCase.execute('obj1', { title: '' })).rejects.toThrow(ValidationError);
  });
});
