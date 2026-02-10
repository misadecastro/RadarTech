class EvaluationController {
  constructor({ createEvaluation, listEvaluations, getEvaluation, updateEvaluation, deleteEvaluation }) {
    this.createEvaluation = createEvaluation;
    this.listEvaluations = listEvaluations;
    this.getEvaluation = getEvaluation;
    this.updateEvaluation = updateEvaluation;
    this.deleteEvaluation = deleteEvaluation;
  }

  async create(req, res, next) {
    try {
      const result = await this.createEvaluation.execute(req.body);
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const result = await this.listEvaluations.execute();
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await this.getEvaluation.execute(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await this.updateEvaluation.execute(req.params.id, req.body);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async remove(req, res, next) {
    try {
      await this.deleteEvaluation.execute(req.params.id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

module.exports = EvaluationController;
