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

module.exports = { ValidationError, DuplicateCompetencyError, EvaluationNotFoundError };
