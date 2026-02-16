const { Router } = require('express');
const MongoEvaluationRepository = require('../../database/MongoEvaluationRepository');
const MongoObjectiveRepository = require('../../database/MongoObjectiveRepository');
const MongoKeyResultRepository = require('../../database/MongoKeyResultRepository');
const MongoInitiativeRepository = require('../../database/MongoInitiativeRepository');
const GetDashboard = require('../../../application/use-cases/dashboard/GetDashboard');
const DashboardController = require('../../../interfaces/controllers/DashboardController');

function createDashboardRoutes() {
  const router = Router();
  const evaluationRepository = new MongoEvaluationRepository();
  const objectiveRepository = new MongoObjectiveRepository();
  const keyResultRepository = new MongoKeyResultRepository();
  const initiativeRepository = new MongoInitiativeRepository();

  const controller = new DashboardController({
    getDashboard: new GetDashboard(evaluationRepository, objectiveRepository, keyResultRepository, initiativeRepository),
  });

  router.get('/dashboard', (req, res, next) => controller.getSummary(req, res, next));

  return router;
}

module.exports = createDashboardRoutes;
