class ListEvaluations {
  constructor(evaluationRepository) {
    this.evaluationRepository = evaluationRepository;
  }

  async execute() {
    const data = await this.evaluationRepository.findAll();
    return { data, total: data.length };
  }
}

module.exports = ListEvaluations;
