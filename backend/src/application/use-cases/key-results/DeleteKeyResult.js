const { KeyResultNotFoundError } = require('../../../domain/errors');

class DeleteKeyResult {
  constructor(keyResultRepository, initiativeRepository) {
    this.keyResultRepository = keyResultRepository;
    this.initiativeRepository = initiativeRepository;
  }

  async execute(id) {
    const existing = await this.keyResultRepository.findById(id);
    if (!existing) {
      throw new KeyResultNotFoundError();
    }

    // Cascade: delete initiatives first
    await this.initiativeRepository.deleteByKeyResultId(id);

    // Delete the key result
    await this.keyResultRepository.delete(id);
  }
}

module.exports = DeleteKeyResult;
