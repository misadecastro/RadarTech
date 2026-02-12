const Initiative = require('../../../domain/entities/Initiative');
const { KeyResultNotFoundError } = require('../../../domain/errors');

class CreateInitiative {
  constructor(initiativeRepository, keyResultRepository) {
    this.initiativeRepository = initiativeRepository;
    this.keyResultRepository = keyResultRepository;
  }

  async execute(keyResultId, data) {
    const keyResult = await this.keyResultRepository.findById(keyResultId);
    if (!keyResult) {
      throw new KeyResultNotFoundError();
    }
    const entity = new Initiative({ ...data, keyResultId, status: 'IN_PROGRESS', progress: 0 });
    return this.initiativeRepository.create(entity.toJSON());
  }
}

module.exports = CreateInitiative;
