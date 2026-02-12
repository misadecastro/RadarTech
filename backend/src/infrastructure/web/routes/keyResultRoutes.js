const { Router } = require('express');
const MongoObjectiveRepository = require('../../database/MongoObjectiveRepository');
const MongoKeyResultRepository = require('../../database/MongoKeyResultRepository');
const KeyResultController = require('../../../interfaces/controllers/KeyResultController');
const MongoInitiativeRepository = require('../../database/MongoInitiativeRepository');
const CreateKeyResult = require('../../../application/use-cases/key-results/CreateKeyResult');
const ListKeyResults = require('../../../application/use-cases/key-results/ListKeyResults');
const GetKeyResult = require('../../../application/use-cases/key-results/GetKeyResult');
const UpdateKeyResult = require('../../../application/use-cases/key-results/UpdateKeyResult');
const DeleteKeyResult = require('../../../application/use-cases/key-results/DeleteKeyResult');

function createKeyResultRoutes() {
  const router = Router();
  const objectiveRepository = new MongoObjectiveRepository();
  const keyResultRepository = new MongoKeyResultRepository();
  const initiativeRepository = new MongoInitiativeRepository();

  const controller = new KeyResultController({
    createKeyResult: new CreateKeyResult(keyResultRepository, objectiveRepository),
    listKeyResults: new ListKeyResults(keyResultRepository, objectiveRepository),
    getKeyResult: new GetKeyResult(keyResultRepository, initiativeRepository),
    updateKeyResult: new UpdateKeyResult(keyResultRepository),
    deleteKeyResult: new DeleteKeyResult(keyResultRepository, initiativeRepository),
  });

  router.post('/objectives/:objectiveId/key-results', (req, res, next) => controller.create(req, res, next));
  router.get('/objectives/:objectiveId/key-results', (req, res, next) => controller.list(req, res, next));
  router.get('/key-results/:id', (req, res, next) => controller.getById(req, res, next));
  router.put('/key-results/:id', (req, res, next) => controller.update(req, res, next));
  router.delete('/key-results/:id', (req, res, next) => controller.remove(req, res, next));

  return router;
}

module.exports = createKeyResultRoutes;
