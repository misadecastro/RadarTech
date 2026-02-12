const { Router } = require('express');
const MongoKeyResultRepository = require('../../database/MongoKeyResultRepository');
const MongoInitiativeRepository = require('../../database/MongoInitiativeRepository');
const InitiativeController = require('../../../interfaces/controllers/InitiativeController');
const CreateInitiative = require('../../../application/use-cases/initiatives/CreateInitiative');
const ListInitiatives = require('../../../application/use-cases/initiatives/ListInitiatives');
const UpdateInitiative = require('../../../application/use-cases/initiatives/UpdateInitiative');
const GetInitiative = require('../../../application/use-cases/initiatives/GetInitiative');
const DeleteInitiative = require('../../../application/use-cases/initiatives/DeleteInitiative');

function createInitiativeRoutes() {
  const router = Router();
  const keyResultRepository = new MongoKeyResultRepository();
  const initiativeRepository = new MongoInitiativeRepository();

  const controller = new InitiativeController({
    createInitiative: new CreateInitiative(initiativeRepository, keyResultRepository),
    listInitiatives: new ListInitiatives(initiativeRepository, keyResultRepository),
    getInitiative: new GetInitiative(initiativeRepository),
    updateInitiative: new UpdateInitiative(initiativeRepository),
    deleteInitiative: new DeleteInitiative(initiativeRepository),
  });

  router.post('/key-results/:keyResultId/initiatives', (req, res, next) => controller.create(req, res, next));
  router.get('/key-results/:keyResultId/initiatives', (req, res, next) => controller.list(req, res, next));
  router.get('/initiatives/:id', (req, res, next) => controller.getById(req, res, next));
  router.put('/initiatives/:id', (req, res, next) => controller.update(req, res, next));
  router.delete('/initiatives/:id', (req, res, next) => controller.remove(req, res, next));

  return router;
}

module.exports = createInitiativeRoutes;
