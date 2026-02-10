const MonthlyEvaluation = require('../../domain/entities/MonthlyEvaluation');
const { EvaluationNotFoundError, DuplicateCompetencyError } = require('../../domain/errors');

const MONTH_NAMES = [
  '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

class UpdateEvaluation {
  constructor(evaluationRepository) {
    this.evaluationRepository = evaluationRepository;
  }

  async execute(id, data) {
    const existing = await this.evaluationRepository.findById(id);
    if (!existing) {
      throw new EvaluationNotFoundError();
    }

    const entity = new MonthlyEvaluation(data);

    const competencyChanged = existing.month !== entity.month || existing.year !== entity.year;
    if (competencyChanged) {
      const conflict = await this.evaluationRepository.findByCompetency(entity.month, entity.year);
      if (conflict && conflict.id !== id) {
        const monthName = MONTH_NAMES[entity.month] || entity.month;
        throw new DuplicateCompetencyError(
          `Já existe uma avaliação para ${monthName}/${entity.year}.`
        );
      }
    }

    return this.evaluationRepository.update(id, entity.toJSON());
  }
}

module.exports = UpdateEvaluation;
