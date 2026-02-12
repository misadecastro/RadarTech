const { ValidationError } = require('../errors');
const Pillar = require('../value-objects/Pillar');

class Objective {
  constructor(data) {
    this._validate(data);
    this._title = data.title.trim();
    this._pillar = data.pillar;
    const trimmed = data.description && typeof data.description === 'string' ? data.description.trim() : undefined;
    this._description = trimmed && trimmed.length > 0 ? trimmed : undefined;
  }

  _validate(data) {
    const errors = [];

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push({ field: 'title', message: 'Título é obrigatório.' });
    } else if (data.title.trim().length > 200) {
      errors.push({ field: 'title', message: 'Título não pode exceder 200 caracteres.' });
    }

    if (!data.pillar || !Pillar.isValid(data.pillar)) {
      errors.push({ field: 'pillar', message: 'Pilar inválido. Valores aceitos: COST_REDUCTION, INNOVATION, PEOPLE_CARE.' });
    }

    if (data.description !== undefined && data.description !== null && typeof data.description === 'string' && data.description.trim().length > 1000) {
      errors.push({ field: 'description', message: 'Descrição não pode exceder 1000 caracteres.' });
    }

    if (errors.length > 0) {
      throw new ValidationError('Dados inválidos no objetivo.', errors);
    }
  }

  get title() { return this._title; }
  get pillar() { return this._pillar; }
  get description() { return this._description; }

  toJSON() {
    return {
      title: this._title,
      pillar: this._pillar,
      description: this._description || null,
    };
  }
}

module.exports = Objective;
