const { EvaluationNotFoundError } = require('../../domain/errors');

class DeleteEvaluation {
  constructor(evaluationRepository) {
    this.evaluationRepository = evaluationRepository;
  }

  async execute(id) {
    const existing = await this.evaluationRepository.findById(id);
    if (!existing) {
      throw new EvaluationNotFoundError();
    }
    await this.evaluationRepository.delete(id);
  }
}

module.exports = DeleteEvaluation;
