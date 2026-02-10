const MonthlyEvaluation = require('../../domain/entities/MonthlyEvaluation');
const { DuplicateCompetencyError } = require('../../domain/errors');

const MONTH_NAMES = [
  '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

class CreateEvaluation {
  constructor(evaluationRepository) {
    this.evaluationRepository = evaluationRepository;
  }

  async execute(data) {
    const entity = new MonthlyEvaluation(data);
    const existing = await this.evaluationRepository.findByCompetency(entity.month, entity.year);
    if (existing) {
      const monthName = MONTH_NAMES[entity.month] || entity.month;
      throw new DuplicateCompetencyError(
        `Já existe uma avaliação para ${monthName}/${entity.year}.`
      );
    }
    return this.evaluationRepository.create(entity.toJSON());
  }
}

module.exports = CreateEvaluation;
