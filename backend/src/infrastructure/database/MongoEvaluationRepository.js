const EvaluationRepository = require('../../application/repositories/EvaluationRepository');
const EvaluationModel = require('./models/EvaluationModel');
const { DuplicateCompetencyError, EvaluationNotFoundError } = require('../../domain/errors');

const MONTH_NAMES = [
  '', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function toPlainObject(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    month: doc.month,
    year: doc.year,
    costReductionScore: doc.costReductionScore,
    peopleCareScore: doc.peopleCareScore,
    innovationScore: doc.innovationScore,
    positivePoints: doc.positivePoints,
    negativePoints: doc.negativePoints,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

class MongoEvaluationRepository extends EvaluationRepository {
  async create(evaluationData) {
    try {
      const doc = await EvaluationModel.create(evaluationData);
      return toPlainObject(doc);
    } catch (error) {
      if (error.code === 11000) {
        const month = MONTH_NAMES[evaluationData.month] || evaluationData.month;
        throw new DuplicateCompetencyError(
          `Já existe uma avaliação para ${month}/${evaluationData.year}.`
        );
      }
      throw error;
    }
  }

  async findAll() {
    const docs = await EvaluationModel.find().sort({ year: -1, month: -1 });
    return docs.map(toPlainObject);
  }

  async findById(id) {
    const doc = await EvaluationModel.findById(id);
    return toPlainObject(doc);
  }

  async update(id, evaluationData) {
    try {
      const doc = await EvaluationModel.findByIdAndUpdate(id, evaluationData, {
        new: true,
        runValidators: true,
      });
      if (!doc) {
        throw new EvaluationNotFoundError();
      }
      return toPlainObject(doc);
    } catch (error) {
      if (error.code === 11000) {
        const month = MONTH_NAMES[evaluationData.month] || evaluationData.month;
        throw new DuplicateCompetencyError(
          `Já existe uma avaliação para ${month}/${evaluationData.year}.`
        );
      }
      throw error;
    }
  }

  async delete(id) {
    const doc = await EvaluationModel.findByIdAndDelete(id);
    if (!doc) {
      throw new EvaluationNotFoundError();
    }
  }

  async findByCompetency(month, year) {
    const doc = await EvaluationModel.findOne({ month, year });
    return toPlainObject(doc);
  }
}

module.exports = MongoEvaluationRepository;
