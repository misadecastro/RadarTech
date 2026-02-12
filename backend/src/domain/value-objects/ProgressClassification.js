const { ValidationError } = require('../errors');

class ProgressClassification {
  static classify(percentage) {
    if (typeof percentage !== 'number' || !Number.isInteger(percentage) || percentage < 0 || percentage > 100) {
      throw new ValidationError('Progresso deve ser um número inteiro entre 0 e 100.');
    }

    if (percentage <= 39) {
      return { level: 'LOW', label: 'Baixo Progresso', color: '#EF4444' };
    }
    if (percentage <= 69) {
      return { level: 'MEDIUM', label: 'Progresso Moderado', color: '#EAB308' };
    }
    return { level: 'HIGH', label: 'Bom Progresso', color: '#22C55E' };
  }
}

module.exports = ProgressClassification;
