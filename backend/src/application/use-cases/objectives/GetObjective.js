const { ObjectiveNotFoundError } = require('../../../domain/errors');
const { calculateKeyResultProgress, calculateObjectiveProgress } = require('../../helpers/calculateProgress');

class GetObjective {
  constructor(objectiveRepository, keyResultRepository, initiativeRepository) {
    this.objectiveRepository = objectiveRepository;
    this.keyResultRepository = keyResultRepository;
    this.initiativeRepository = initiativeRepository;
  }

  async execute(id) {
    const objective = await this.objectiveRepository.findById(id);
    if (!objective) {
      throw new ObjectiveNotFoundError();
    }

    const keyResults = await this.keyResultRepository.findByObjectiveId(id);
    const keyResultsWithProgress = await Promise.all(
      keyResults.map(async (kr) => {
        const initiatives = await this.initiativeRepository.findByKeyResultId(kr.id);
        const progress = calculateKeyResultProgress(initiatives);
        return { ...kr, initiatives, progress };
      })
    );

    const objectiveProgress = calculateObjectiveProgress(keyResultsWithProgress);

    return {
      ...objective,
      keyResults: keyResultsWithProgress,
      progress: objectiveProgress,
    };
  }
}

module.exports = GetObjective;
