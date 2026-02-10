require('dotenv').config();
const { connect } = require('../database/connection');
const createApp = require('./app');
const createEvaluationRoutes = require('./routes/evaluationRoutes');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/radartech';

async function start() {
  await connect(MONGODB_URI);

  const evaluationRoutes = createEvaluationRoutes();
  const app = createApp(evaluationRoutes);

  app.listen(PORT, () => {
    console.log(`RadarTech server running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
