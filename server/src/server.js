const env = require('./config/env');
const { connectDB } = require('./config/db');
const BugEntry = require('./models/BugEntry');
const createApp = require('./app');

async function startServer() {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET must be set in environment variables');
  }
  await connectDB(env.mongoUri);
  await BugEntry.init();

  const app = createApp();
  app.listen(env.port, () => {
    process.stdout.write(`FixLog server listening on port ${env.port}\n`);
  });
}

startServer().catch((err) => {
  process.stderr.write(`Failed to start server: ${err.message}\n`);
  process.exit(1);
});
