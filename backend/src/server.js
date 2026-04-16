import http from 'http';
import app from './app.js';
import env from './config/env.js';
import { connectDatabase } from './config/db.js';
import logger from './config/logger.js';
import { startDeadlineScheduler } from './services/scheduler.service.js';
import { initializeSocket } from './socket/index.js';

async function bootstrap() {
  await connectDatabase();
  const server = http.createServer(app);
  initializeSocket(server);
  startDeadlineScheduler();

  server.listen(env.PORT, () => {
    logger.info(`Server listening on port ${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  logger.error(`Failed to start server: ${error.message}`);
  process.exit(1);
});
