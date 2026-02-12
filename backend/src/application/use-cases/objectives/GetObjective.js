const { ObjectiveNotFoundError } = require('../../../domain/errors');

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
        const progress = initiatives.length > 0
          ? Math.round(initiatives.reduce((sum, i) => sum + i.progress, 0) / initiatives.length)
          : 0;
        return { ...kr, initiatives, progress };
      })
    );

    const objectiveProgress = keyResultsWithProgress.length > 0
      ? Math.round(keyResultsWithProgress.reduce((sum, kr) => sum + kr.progress, 0) / keyResultsWithProgress.length)
      : 0;

    return {
      ...objective,
      keyResults: keyResultsWithProgress,
      progress: objectiveProgress,
    };
  }
}

module.exports = GetObjective;
