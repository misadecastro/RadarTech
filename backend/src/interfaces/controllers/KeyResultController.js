class KeyResultController {
  constructor({ createKeyResult, listKeyResults, getKeyResult, updateKeyResult, deleteKeyResult }) {
    this.createKeyResult = createKeyResult;
    this.listKeyResults = listKeyResults;
    this.getKeyResult = getKeyResult;
    this.updateKeyResult = updateKeyResult;
    this.deleteKeyResult = deleteKeyResult;
  }

  async create(req, res, next) {
    try {
      const result = await this.createKeyResult.execute(req.params.objectiveId, req.body);
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async list(req, res, next) {
    try {
      const result = await this.listKeyResults.execute(req.params.objectiveId);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const result = await this.getKeyResult.execute(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await this.updateKeyResult.execute(req.params.id, req.body);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async remove(req, res, next) {
    try {
      await this.deleteKeyResult.execute(req.params.id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

module.exports = KeyResultController;
