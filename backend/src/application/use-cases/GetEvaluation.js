const { EvaluationNotFoundError } = require('../../domain/errors');

class GetEvaluation {
  constructor(evaluationRepository) {
    this.evaluationRepository = evaluationRepository;
  }

  async execute(id) {
    const evaluation = await this.evaluationRepository.findById(id);
    if (!evaluation) {
      throw new EvaluationNotFoundError();
    }
    return evaluation;
  }
}

module.exports = GetEvaluation;
