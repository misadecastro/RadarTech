require('dotenv').config();
const { connect } = require('../database/connection');
const createApp = require('./app');
const createEvaluationRoutes = require('./routes/evaluationRoutes');
const createObjectiveRoutes = require('./routes/objectiveRoutes');
const createKeyResultRoutes = require('./routes/keyResultRoutes');
const createInitiativeRoutes = require('./routes/initiativeRoutes');
const createDashboardRoutes = require('./routes/dashboardRoutes');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/radartech';

async function start() {
  await connect(MONGODB_URI);

  const evaluationRoutes = createEvaluationRoutes();
  const objectiveRoutes = createObjectiveRoutes();
  const keyResultRoutes = createKeyResultRoutes();
  const initiativeRoutes = createInitiativeRoutes();
  const dashboardRoutes = createDashboardRoutes();
  const app = createApp({ evaluationRoutes, objectiveRoutes, keyResultRoutes, initiativeRoutes, dashboardRoutes });

  app.listen(PORT, () => {
    console.log(`RadarTech server running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
