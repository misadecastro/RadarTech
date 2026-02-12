const { ValidationError } = require('../errors');

class KeyResult {
  constructor(data) {
    this._validate(data);
    this._title = data.title.trim();
    this._objectiveId = data.objectiveId;
  }

  _validate(data) {
    const errors = [];

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push({ field: 'title', message: 'Título é obrigatório.' });
    } else if (data.title.trim().length > 200) {
      errors.push({ field: 'title', message: 'Título não pode exceder 200 caracteres.' });
    }

    if (!data.objectiveId) {
      errors.push({ field: 'objectiveId', message: 'ID do objetivo é obrigatório.' });
    }

    if (errors.length > 0) {
      throw new ValidationError('Dados inválidos no resultado chave.', errors);
    }
  }

  get title() { return this._title; }
  get objectiveId() { return this._objectiveId; }

  toJSON() {
    return {
      title: this._title,
      objectiveId: this._objectiveId,
    };
  }
}

module.exports = KeyResult;
