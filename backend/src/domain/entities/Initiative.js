const { ValidationError } = require('../errors');
const InitiativeStatus = require('../value-objects/InitiativeStatus');

class Initiative {
  constructor(data) {
    this._validate(data);
    this._title = data.title.trim();
    this._keyResultId = data.keyResultId;
    this._status = data.status || 'IN_PROGRESS';
    this._progress = data.progress ?? 0;

    if (this._status === 'COMPLETED') {
      this._progress = 100;
    }
  }

  _validate(data) {
    const errors = [];

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push({ field: 'title', message: 'Título é obrigatório.' });
    } else if (data.title.trim().length > 500) {
      errors.push({ field: 'title', message: 'Título não pode exceder 500 caracteres.' });
    }

    if (!data.keyResultId) {
      errors.push({ field: 'keyResultId', message: 'ID do resultado chave é obrigatório.' });
    }

    if (data.status !== undefined && !InitiativeStatus.isValid(data.status)) {
      errors.push({ field: 'status', message: 'Status inválido. Valores aceitos: IN_PROGRESS, COMPLETED, CANCELLED.' });
    }

    const progress = data.progress ?? 0;
    if (typeof progress !== 'number' || !Number.isInteger(progress) || progress < 0 || progress > 100) {
      errors.push({ field: 'progress', message: 'Progresso deve ser um número inteiro entre 0 e 100.' });
    }

    if (errors.length > 0) {
      throw new ValidationError('Dados inválidos na iniciativa.', errors);
    }
  }

  get title() { return this._title; }
  get keyResultId() { return this._keyResultId; }
  get status() { return this._status; }
  get progress() { return this._progress; }

  toJSON() {
    return {
      title: this._title,
      keyResultId: this._keyResultId,
      status: this._status,
      progress: this._progress,
    };
  }
}

module.exports = Initiative;
