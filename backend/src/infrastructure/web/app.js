const express = require('express');
const cors = require('cors');
const path = require('path');
const { ValidationError, DuplicateCompetencyError, EvaluationNotFoundError } = require('../../domain/errors');

function createApp(evaluationRoutes) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const frontendPath = path.join(__dirname, '..', '..', '..', '..', 'frontend', 'public');
  app.use(express.static(frontendPath));

  app.use('/api/evaluations', evaluationRoutes);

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
    console.error('Unexpected error:', err);
    return res.status(500).json({
      error: 'InternalError',
      message: 'Erro interno do servidor.',
    });
  });

  return app;
}

module.exports = createApp;
