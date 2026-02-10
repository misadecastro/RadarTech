const { Router } = require('express');
const MongoEvaluationRepository = require('../../database/MongoEvaluationRepository');
const EvaluationController = require('../../../interfaces/controllers/EvaluationController');
const CreateEvaluation = require('../../../application/use-cases/CreateEvaluation');
const ListEvaluations = require('../../../application/use-cases/ListEvaluations');
const GetEvaluation = require('../../../application/use-cases/GetEvaluation');
const UpdateEvaluation = require('../../../application/use-cases/UpdateEvaluation');
const DeleteEvaluation = require('../../../application/use-cases/DeleteEvaluation');

function createEvaluationRoutes() {
  const router = Router();
  const repository = new MongoEvaluationRepository();

  const controller = new EvaluationController({
    createEvaluation: new CreateEvaluation(repository),
    listEvaluations: new ListEvaluations(repository),
    getEvaluation: new GetEvaluation(repository),
    updateEvaluation: new UpdateEvaluation(repository),
    deleteEvaluation: new DeleteEvaluation(repository),
  });

  router.post('/', (req, res, next) => controller.create(req, res, next));
  router.get('/', (req, res, next) => controller.list(req, res, next));
  router.get('/:id', (req, res, next) => controller.getById(req, res, next));
  router.put('/:id', (req, res, next) => controller.update(req, res, next));
  router.delete('/:id', (req, res, next) => controller.remove(req, res, next));

  return router;
}

module.exports = createEvaluationRoutes;
