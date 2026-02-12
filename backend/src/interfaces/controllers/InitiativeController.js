class InitiativeController {
  constructor({ createInitiative, listInitiatives, getInitiative, updateInitiative, deleteInitiative }) {
    this.createInitiative = createInitiative;
    this.listInitiatives = listInitiatives;
    this.getInitiative = getInitiative;
    this.updateInitiative = updateInitiative;
    this.deleteInitiative = deleteInitiative;
  }

  async create(req, res, next) {
    try {
      const result = await this.createInitiative.execute(req.params.keyResultId, req.body);
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const result = await this.listInitiatives.execute(req.params.keyResultId);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await this.getInitiative.execute(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await this.updateInitiative.execute(req.params.id, req.body);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async remove(req, res, next) {
    try {
      await this.deleteInitiative.execute(req.params.id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

module.exports = InitiativeController;
