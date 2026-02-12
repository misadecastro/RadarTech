class ObjectiveController {
  constructor({ createObjective, listObjectives, getObjective, updateObjective, deleteObjective }) {
    this.createObjective = createObjective;
    this.listObjectives = listObjectives;
    this.getObjective = getObjective;
    this.updateObjective = updateObjective;
    this.deleteObjective = deleteObjective;
  }

  async create(req, res, next) {
    try {
      const result = await this.createObjective.execute(req.body);
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const result = await this.listObjectives.execute();
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await this.getObjective.execute(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await this.updateObjective.execute(req.params.id, req.body);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async remove(req, res, next) {
    try {
      await this.deleteObjective.execute(req.params.id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ObjectiveController;
