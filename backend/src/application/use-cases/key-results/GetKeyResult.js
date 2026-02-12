const { KeyResultNotFoundError } = require('../../../domain/errors');

class GetKeyResult {
  constructor(keyResultRepository, initiativeRepository) {
    this.keyResultRepository = keyResultRepository;
    this.initiativeRepository = initiativeRepository;
  }

  async execute(id) {
    const keyResult = await this.keyResultRepository.findById(id);
    if (!keyResult) {
      throw new KeyResultNotFoundError();
    }

    const initiatives = await this.initiativeRepository.findByKeyResultId(id);
    const progress = initiatives.length > 0
      ? Math.round(initiatives.reduce((sum, i) => sum + i.progress, 0) / initiatives.length)
      : 0;

    return {
      ...keyResult,
      initiatives,
      progress,
    };
  }
}

module.exports = GetKeyResult;
