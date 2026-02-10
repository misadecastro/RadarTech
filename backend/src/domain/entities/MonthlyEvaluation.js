const { ValidationError } = require('../errors');

class MonthlyEvaluation {
  constructor(data) {
    this._validate(data);
    this._month = data.month;
    this._year = data.year;
    this._costReductionScore = data.costReductionScore ?? 0;
    this._peopleCareScore = data.peopleCareScore ?? 0;
    this._innovationScore = data.innovationScore ?? 0;
    this._positivePoints = data.positivePoints ?? '';
    this._negativePoints = data.negativePoints ?? '';
  }

  _validate(data) {
    const errors = [];

    if (!this._isValidInteger(data.month, 1, 12)) {
      errors.push({ field: 'month', message: 'Mês é obrigatório e deve ser entre 1 e 12.' });
    }
    if (!this._isValidInteger(data.year, 2020, 2100)) {
      errors.push({ field: 'year', message: 'Ano é obrigatório e deve ser entre 2020 e 2100.' });
    }
    if (data.costReductionScore !== undefined && !this._isValidScore(data.costReductionScore)) {
      errors.push({ field: 'costReductionScore', message: 'Valor deve ser um inteiro entre 0 e 10.' });
    }
    if (data.peopleCareScore !== undefined && !this._isValidScore(data.peopleCareScore)) {
      errors.push({ field: 'peopleCareScore', message: 'Valor deve ser um inteiro entre 0 e 10.' });
    }
    if (data.innovationScore !== undefined && !this._isValidScore(data.innovationScore)) {
      errors.push({ field: 'innovationScore', message: 'Valor deve ser um inteiro entre 0 e 10.' });
    }
    if (data.positivePoints !== undefined && data.positivePoints !== '' && typeof data.positivePoints !== 'string') {
      errors.push({ field: 'positivePoints', message: 'Pontos positivos deve ser texto.' });
    }
    if (typeof data.positivePoints === 'string' && data.positivePoints.length > 5000) {
      errors.push({ field: 'positivePoints', message: 'Pontos positivos não pode exceder 5000 caracteres.' });
    }
    if (data.negativePoints !== undefined && data.negativePoints !== '' && typeof data.negativePoints !== 'string') {
      errors.push({ field: 'negativePoints', message: 'Pontos negativos deve ser texto.' });
    }
    if (typeof data.negativePoints === 'string' && data.negativePoints.length > 5000) {
      errors.push({ field: 'negativePoints', message: 'Pontos negativos não pode exceder 5000 caracteres.' });
    }

    if (errors.length > 0) {
      throw new ValidationError('Dados inválidos na avaliação.', errors);
    }
  }

  _isValidInteger(value, min, max) {
    return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
  }

  _isValidScore(value) {
    return this._isValidInteger(value, 0, 10);
  }

  get month() { return this._month; }
  get year() { return this._year; }
  get costReductionScore() { return this._costReductionScore; }
  get peopleCareScore() { return this._peopleCareScore; }
  get innovationScore() { return this._innovationScore; }
  get positivePoints() { return this._positivePoints; }
  get negativePoints() { return this._negativePoints; }

  toJSON() {
    return {
      month: this._month,
      year: this._year,
      costReductionScore: this._costReductionScore,
      peopleCareScore: this._peopleCareScore,
      innovationScore: this._innovationScore,
      positivePoints: this._positivePoints,
      negativePoints: this._negativePoints,
    };
  }
}

module.exports = MonthlyEvaluation;
