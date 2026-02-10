const { ValidationError } = require('../errors');

class PerformanceRating {
  static classify(score) {
    if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 10) {
      throw new ValidationError('Pontuação deve ser um número inteiro entre 0 e 10.');
    }

    if (score <= 4) {
      return { rating: 'BELOW_EXPECTED', label: 'Abaixo do Esperado', color: '#EF4444' };
    }
    if (score <= 7) {
      return { rating: 'WITHIN_EXPECTED', label: 'Dentro do Esperado', color: '#EAB308' };
    }
    return { rating: 'ABOVE_EXPECTED', label: 'Acima do Esperado', color: '#22C55E' };
  }
}

module.exports = PerformanceRating;
