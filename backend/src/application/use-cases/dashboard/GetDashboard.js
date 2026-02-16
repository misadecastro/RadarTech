const { calculateKeyResultProgress, calculateObjectiveProgress } = require('../../helpers/calculateProgress');
const PerformanceRating = require('../../../domain/value-objects/PerformanceRating');
const ProgressClassification = require('../../../domain/value-objects/ProgressClassification');
const Pillar = require('../../../domain/value-objects/Pillar');

const MONTH_LABELS = [
  '', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

class GetDashboard {
  constructor(evaluationRepository, objectiveRepository, keyResultRepository, initiativeRepository) {
    this.evaluationRepository = evaluationRepository;
    this.objectiveRepository = objectiveRepository;
    this.keyResultRepository = keyResultRepository;
    this.initiativeRepository = initiativeRepository;
  }

  async execute() {
    const [evaluations, objectives] = await Promise.all([
      this.evaluationRepository.findAll(),
      this.objectiveRepository.findAll(),
    ]);

    const evaluationSummary = this._buildEvaluationSummary(evaluations);
    const evolution = this._buildEvolution(evaluations);
    const okrIndicators = await this._buildOkrIndicators(objectives);

    return { evaluationSummary, evolution, okrIndicators };
  }

  _buildEvaluationSummary(evaluations) {
    if (evaluations.length === 0) {
      return { total: 0, latest: null, averages: null };
    }

    const sorted = [...evaluations].sort((a, b) =>
      a.year !== b.year ? b.year - a.year : b.month - a.month
    );
    const latest = sorted[0];

    return {
      total: evaluations.length,
      latest: {
        id: latest.id,
        month: latest.month,
        year: latest.year,
        costReductionScore: latest.costReductionScore,
        peopleCareScore: latest.peopleCareScore,
        innovationScore: latest.innovationScore,
        ratings: {
          costReduction: PerformanceRating.classify(latest.costReductionScore),
          peopleCare: PerformanceRating.classify(latest.peopleCareScore),
          innovation: PerformanceRating.classify(latest.innovationScore),
        },
      },
      averages: {
        costReduction: this._round1(evaluations.reduce((s, e) => s + e.costReductionScore, 0) / evaluations.length),
        peopleCare: this._round1(evaluations.reduce((s, e) => s + e.peopleCareScore, 0) / evaluations.length),
        innovation: this._round1(evaluations.reduce((s, e) => s + e.innovationScore, 0) / evaluations.length),
      },
    };
  }

  _buildEvolution(evaluations) {
    if (evaluations.length === 0) return [];

    return [...evaluations]
      .sort((a, b) => a.year !== b.year ? a.year - b.year : a.month - b.month)
      .map(e => ({
        month: e.month,
        year: e.year,
        label: `${MONTH_LABELS[e.month]}/${e.year}`,
        costReductionScore: e.costReductionScore,
        peopleCareScore: e.peopleCareScore,
        innovationScore: e.innovationScore,
      }));
  }

  async _buildOkrIndicators(objectives) {
    if (objectives.length === 0) {
      return {
        overallProgress: 0,
        progressClassification: ProgressClassification.classify(0),
        byPillar: [],
        counters: { objectives: 0, keyResults: 0, initiatives: 0 },
        initiativeDistribution: {
          inProgress: { count: 0, percentage: 0 },
          completed: { count: 0, percentage: 0 },
          cancelled: { count: 0, percentage: 0 },
        },
      };
    }

    let totalKRs = 0;
    const allInitiatives = [];
    const objectivesWithProgress = [];

    for (const obj of objectives) {
      const keyResults = await this.keyResultRepository.findByObjectiveId(obj.id);
      totalKRs += keyResults.length;

      const krsWithProgress = await Promise.all(
        keyResults.map(async (kr) => {
          const initiatives = await this.initiativeRepository.findByKeyResultId(kr.id);
          allInitiatives.push(...initiatives);
          return { ...kr, progress: calculateKeyResultProgress(initiatives) };
        })
      );

      const objProgress = calculateObjectiveProgress(krsWithProgress);
      objectivesWithProgress.push({ ...obj, progress: objProgress });
    }

    const overallProgress = calculateObjectiveProgress(objectivesWithProgress);

    // Group by pillar
    const pillarGroups = {};
    for (const obj of objectivesWithProgress) {
      if (!pillarGroups[obj.pillar]) {
        pillarGroups[obj.pillar] = [];
      }
      pillarGroups[obj.pillar].push(obj);
    }

    const byPillar = Object.entries(pillarGroups).map(([pillar, objs]) => {
      const pillarProgress = Math.round(objs.reduce((s, o) => s + o.progress, 0) / objs.length);
      return {
        pillar,
        label: Pillar.getLabel(pillar),
        progress: pillarProgress,
        classification: ProgressClassification.classify(pillarProgress),
        objectiveCount: objs.length,
      };
    });

    // Initiative distribution
    const totalInits = allInitiatives.length;
    const inProgress = allInitiatives.filter(i => i.status === 'IN_PROGRESS').length;
    const completed = allInitiatives.filter(i => i.status === 'COMPLETED').length;
    const cancelled = allInitiatives.filter(i => i.status === 'CANCELLED').length;

    return {
      overallProgress,
      progressClassification: ProgressClassification.classify(overallProgress),
      byPillar,
      counters: {
        objectives: objectives.length,
        keyResults: totalKRs,
        initiatives: totalInits,
      },
      initiativeDistribution: {
        inProgress: { count: inProgress, percentage: totalInits > 0 ? this._round1(inProgress / totalInits * 100) : 0 },
        completed: { count: completed, percentage: totalInits > 0 ? this._round1(completed / totalInits * 100) : 0 },
        cancelled: { count: cancelled, percentage: totalInits > 0 ? this._round1(cancelled / totalInits * 100) : 0 },
      },
    };
  }

  _round1(value) {
    return Math.round(value * 10) / 10;
  }
}

module.exports = GetDashboard;
