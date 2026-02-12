class ListObjectives {
  constructor(objectiveRepository) {
    this.objectiveRepository = objectiveRepository;
  }

  async execute() {
    const data = await this.objectiveRepository.findAll();
    return { data, total: data.length };
  }
}

module.exports = ListObjectives;
