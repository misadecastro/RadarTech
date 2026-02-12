const KeyResult = require('../../../domain/entities/KeyResult');
const { KeyResultNotFoundError } = require('../../../domain/errors');

class UpdateKeyResult {
  constructor(keyResultRepository) {
    this.keyResultRepository = keyResultRepository;
  }

  async execute(id, data) {
    const existing = await this.keyResultRepository.findById(id);
    if (!existing) {
      throw new KeyResultNotFoundError();
    }

    const entity = new KeyResult({
      title: data.title !== undefined ? data.title : existing.title,
      objectiveId: existing.objectiveId,
    });

    return this.keyResultRepository.update(id, entity.toJSON());
  }
}

module.exports = UpdateKeyResult;
