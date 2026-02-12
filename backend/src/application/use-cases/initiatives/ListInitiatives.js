const { KeyResultNotFoundError } = require('../../../domain/errors');

class ListInitiatives {
  constructor(initiativeRepository, keyResultRepository) {
    this.initiativeRepository = initiativeRepository;
    this.keyResultRepository = keyResultRepository;
  }

  async execute(keyResultId) {
    const keyResult = await this.keyResultRepository.findById(keyResultId);
    if (!keyResult) {
      throw new KeyResultNotFoundError();
    }
    const data = await this.initiativeRepository.findByKeyResultId(keyResultId);
    return { data, total: data.length };
  }
}

module.exports = ListInitiatives;
