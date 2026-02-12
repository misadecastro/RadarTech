const { InitiativeNotFoundError } = require('../../../domain/errors');

class DeleteInitiative {
  constructor(initiativeRepository) {
    this.initiativeRepository = initiativeRepository;
  }

  async execute(id) {
    const existing = await this.initiativeRepository.findById(id);
    if (!existing) {
      throw new InitiativeNotFoundError();
    }
    await this.initiativeRepository.delete(id);
  }
}

module.exports = DeleteInitiative;
