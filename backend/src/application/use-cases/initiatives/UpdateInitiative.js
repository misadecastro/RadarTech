const Initiative = require('../../../domain/entities/Initiative');
const { InitiativeNotFoundError, ValidationError } = require('../../../domain/errors');

class UpdateInitiative {
  constructor(initiativeRepository) {
    this.initiativeRepository = initiativeRepository;
  }

  async execute(id, data) {
    const existing = await this.initiativeRepository.findById(id);
    if (!existing) {
      throw new InitiativeNotFoundError();
    }

    const newStatus = data.status || existing.status;
    const hasProgressChange = data.progress !== undefined;

    // Block manual progress edit when COMPLETED (unless also changing status away from COMPLETED)
    if (existing.status === 'COMPLETED' && hasProgressChange && newStatus === 'COMPLETED') {
      throw new ValidationError('Não é possível alterar o progresso de uma iniciativa concluída.', [
        { field: 'progress', message: 'Progresso não pode ser editado quando status é Concluído.' },
      ]);
    }

    // Determine progress
    let progress;
    if (newStatus === 'COMPLETED') {
      progress = 100;
    } else if (newStatus === 'CANCELLED' && !hasProgressChange) {
      progress = existing.progress;
    } else if (hasProgressChange) {
      progress = data.progress;
    } else {
      progress = existing.progress;
    }

    // Validate through entity
    const entity = new Initiative({
      title: data.title || existing.title,
      keyResultId: existing.keyResultId,
      status: newStatus,
      progress,
    });

    const updateData = entity.toJSON();
    return this.initiativeRepository.update(id, updateData);
  }
}

module.exports = UpdateInitiative;
