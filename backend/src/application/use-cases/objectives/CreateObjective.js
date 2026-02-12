const Objective = require('../../../domain/entities/Objective');

class CreateObjective {
  constructor(objectiveRepository) {
    this.objectiveRepository = objectiveRepository;
  }

  async execute(data) {
    const entity = new Objective(data);
    return this.objectiveRepository.create(entity.toJSON());
  }
}

module.exports = CreateObjective;
