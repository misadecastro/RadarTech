const Objective = require('../../../domain/entities/Objective');
const { ObjectiveNotFoundError } = require('../../../domain/errors');

class UpdateObjective {
  constructor(objectiveRepository) {
    this.objectiveRepository = objectiveRepository;
  }

  async execute(id, data) {
    const existing = await this.objectiveRepository.findById(id);
    if (!existing) {
      throw new ObjectiveNotFoundError();
    }

    const entity = new Objective({
      title: data.title !== undefined ? data.title : existing.title,
      pillar: data.pillar !== undefined ? data.pillar : existing.pillar,
      description: data.description !== undefined ? data.description : existing.description,
    });

    return this.objectiveRepository.update(id, entity.toJSON());
  }
}

module.exports = UpdateObjective;
