const KeyResult = require('../../../domain/entities/KeyResult');
const { ObjectiveNotFoundError } = require('../../../domain/errors');

class CreateKeyResult {
  constructor(keyResultRepository, objectiveRepository) {
    this.keyResultRepository = keyResultRepository;
    this.objectiveRepository = objectiveRepository;
  }

  async execute(objectiveId, data) {
    const objective = await this.objectiveRepository.findById(objectiveId);
    if (!objective) {
      throw new ObjectiveNotFoundError();
    }
    const entity = new KeyResult({ ...data, objectiveId });
    return this.keyResultRepository.create(entity.toJSON());
  }
}

module.exports = CreateKeyResult;
