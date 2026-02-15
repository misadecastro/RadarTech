const { calculateKeyResultProgress, calculateObjectiveProgress } = require('../../helpers/calculateProgress');

class ListObjectives {
  constructor(objectiveRepository, keyResultRepository, initiativeRepository) {
    this.objectiveRepository = objectiveRepository;
    this.keyResultRepository = keyResultRepository;
    this.initiativeRepository = initiativeRepository;
  }

  async execute() {
    const objectives = await this.objectiveRepository.findAll();

    const data = await Promise.all(
      objectives.map(async (obj) => {
        const keyResults = await this.keyResultRepository.findByObjectiveId(obj.id);
        const keyResultsWithProgress = await Promise.all(
          keyResults.map(async (kr) => {
            const initiatives = await this.initiativeRepository.findByKeyResultId(kr.id);
            return { ...kr, progress: calculateKeyResultProgress(initiatives) };
          })
        );
        const progress = calculateObjectiveProgress(keyResultsWithProgress);
        return { ...obj, progress };
      })
    );

    return { data, total: data.length };
  }
}

module.exports = ListObjectives;
