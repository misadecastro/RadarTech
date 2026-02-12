const { InitiativeNotFoundError } = require('../../../domain/errors');

class GetInitiative {
  constructor(initiativeRepository) {
    this.initiativeRepository = initiativeRepository;
  }

  async execute(id) {
    const initiative = await this.initiativeRepository.findById(id);
    if (!initiative) {
      throw new InitiativeNotFoundError();
    }
    return initiative;
  }
}

module.exports = GetInitiative;
