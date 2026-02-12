const { ObjectiveNotFoundError } = require('../../../domain/errors');

class DeleteObjective {
  constructor(objectiveRepository, keyResultRepository, initiativeRepository) {
    this.objectiveRepository = objectiveRepository;
    this.keyResultRepository = keyResultRepository;
    this.initiativeRepository = initiativeRepository;
  }

  async execute(id) {
    const existing = await this.objectiveRepository.findById(id);
    if (!existing) {
      throw new ObjectiveNotFoundError();
    }

    // Cascade: delete initiatives for each key result
    const keyResults = await this.keyResultRepository.findByObjectiveId(id);
    for (const kr of keyResults) {
      await this.initiativeRepository.deleteByKeyResultId(kr.id);
    }

    // Delete all key results for this objective
    await this.keyResultRepository.deleteByObjectiveId(id);

    // Delete the objective
    await this.objectiveRepository.delete(id);
  }
}

module.exports = DeleteObjective;
