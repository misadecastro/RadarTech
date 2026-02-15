const { Router } = require('express');
const MongoObjectiveRepository = require('../../database/MongoObjectiveRepository');
const ObjectiveController = require('../../../interfaces/controllers/ObjectiveController');
const MongoKeyResultRepository = require('../../database/MongoKeyResultRepository');
const MongoInitiativeRepository = require('../../database/MongoInitiativeRepository');
const CreateObjective = require('../../../application/use-cases/objectives/CreateObjective');
const ListObjectives = require('../../../application/use-cases/objectives/ListObjectives');
const GetObjective = require('../../../application/use-cases/objectives/GetObjective');
const UpdateObjective = require('../../../application/use-cases/objectives/UpdateObjective');
const DeleteObjective = require('../../../application/use-cases/objectives/DeleteObjective');

function createObjectiveRoutes() {
  const router = Router();
  const objectiveRepository = new MongoObjectiveRepository();
  const keyResultRepository = new MongoKeyResultRepository();
  const initiativeRepository = new MongoInitiativeRepository();

  const controller = new ObjectiveController({
    createObjective: new CreateObjective(objectiveRepository),
    listObjectives: new ListObjectives(objectiveRepository, keyResultRepository, initiativeRepository),
    getObjective: new GetObjective(objectiveRepository, keyResultRepository, initiativeRepository),
    updateObjective: new UpdateObjective(objectiveRepository),
    deleteObjective: new DeleteObjective(objectiveRepository, keyResultRepository, initiativeRepository),
  });

  router.post('/objectives', (req, res, next) => controller.create(req, res, next));
  router.get('/objectives', (req, res, next) => controller.list(req, res, next));
  router.get('/objectives/:id', (req, res, next) => controller.getById(req, res, next));
  router.put('/objectives/:id', (req, res, next) => controller.update(req, res, next));
  router.delete('/objectives/:id', (req, res, next) => controller.remove(req, res, next));

  return router;
}

module.exports = createObjectiveRoutes;
