import app from './app.js';
import { env } from './config/env.js';
import { initDB } from './config/db.js';
import './models/index.js';

const startServer = async () => {
  try {
    // Initialize MySQL Database connection & Sync models
    await initDB();

    app.listen(env.PORT, () => {
      console.log(`🚀 StudyPulse server running on http://localhost:${env.PORT} in [${env.NODE_ENV}] mode`);
      console.log(`📡 Healthcheck available at http://localhost:${env.PORT}/api/health`);
    });
  } catch (error) {
    console.error('💥 Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
