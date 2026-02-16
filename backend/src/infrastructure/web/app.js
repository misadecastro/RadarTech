const express = require('express');
const cors = require('cors');
const path = require('path');
const {
  ValidationError,
  DuplicateCompetencyError,
  EvaluationNotFoundError,
  ObjectiveNotFoundError,
  KeyResultNotFoundError,
  InitiativeNotFoundError,
} = require('../../domain/errors');

function createApp({ evaluationRoutes, objectiveRoutes, keyResultRoutes, initiativeRoutes, dashboardRoutes }) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const frontendPath = path.join(__dirname, '..', '..', '..', '..', 'frontend', 'public');
  app.use(express.static(frontendPath));

  app.use('/api/evaluations', evaluationRoutes);
  if (objectiveRoutes) app.use('/api', objectiveRoutes);
  if (keyResultRoutes) app.use('/api', keyResultRoutes);
  if (initiativeRoutes) app.use('/api', initiativeRoutes);
  if (dashboardRoutes) app.use('/api', dashboardRoutes);

  app.use((err, req, res, next) => {
    if (err instanceof ValidationError) {
      return res.status(400).json({
        error: 'ValidationError',
        message: err.message,
        details: err.details,
      });
    }
    if (err instanceof DuplicateCompetencyError) {
      return res.status(409).json({
        error: 'DuplicateCompetencyError',
        message: err.message,
      });
    }
    if (err instanceof EvaluationNotFoundError) {
      return res.status(404).json({
        error: 'EvaluationNotFoundError',
        message: err.message,
      });
    }
    if (err instanceof ObjectiveNotFoundError) {
      return res.status(404).json({
        error: 'ObjectiveNotFoundError',
        message: err.message,
      });
    }
    if (err instanceof KeyResultNotFoundError) {
      return res.status(404).json({
        error: 'KeyResultNotFoundError',
        message: err.message,
      });
    }
    if (err instanceof InitiativeNotFoundError) {
      return res.status(404).json({
        error: 'InitiativeNotFoundError',
        message: err.message,
      });
    }
    console.error('Unexpected error:', err);
    return res.status(500).json({
      error: 'InternalError',
      message: 'Erro interno do servidor.',
    });
  });

  return app;
}

module.exports = createApp;
