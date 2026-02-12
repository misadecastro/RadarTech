class ValidationError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}

class DuplicateCompetencyError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DuplicateCompetencyError';
  }
}

class EvaluationNotFoundError extends Error {
  constructor(message = 'Avaliação não encontrada.') {
    super(message);
    this.name = 'EvaluationNotFoundError';
  }
}

class ObjectiveNotFoundError extends Error {
  constructor(message = 'Objetivo não encontrado.') {
    super(message);
    this.name = 'ObjectiveNotFoundError';
  }
}

class KeyResultNotFoundError extends Error {
  constructor(message = 'Resultado Chave não encontrado.') {
    super(message);
    this.name = 'KeyResultNotFoundError';
  }
}

class InitiativeNotFoundError extends Error {
  constructor(message = 'Iniciativa não encontrada.') {
    super(message);
    this.name = 'InitiativeNotFoundError';
  }
}

module.exports = {
  ValidationError,
  DuplicateCompetencyError,
  EvaluationNotFoundError,
  ObjectiveNotFoundError,
  KeyResultNotFoundError,
  InitiativeNotFoundError,
};
