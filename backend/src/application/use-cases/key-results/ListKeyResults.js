const { ObjectiveNotFoundError } = require('../../../domain/errors');

class ListKeyResults {
  constructor(keyResultRepository, objectiveRepository) {
    this.keyResultRepository = keyResultRepository;
    this.objectiveRepository = objectiveRepository;
  }

  async execute(objectiveId) {
    const objective = await this.objectiveRepository.findById(objectiveId);
    if (!objective) {
      throw new ObjectiveNotFoundError();
    }
    const data = await this.keyResultRepository.findByObjectiveId(objectiveId);
    return { data, total: data.length };
  }
}

module.exports = ListKeyResults;
