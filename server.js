const fs = require('fs');
const path = require('path');
const express = require('express');
const contactRoutes = require('./routes/contactRoutes');

// Loads key-value pairs from the local .env file into process.env using Node's built-in loader.
function loadEnvironmentVariables() {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

// Initializes the Express app, configures middleware, serves static files, and mounts API routes.
function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));
  app.use('/api', contactRoutes);

  return app;
}

// Starts listening for incoming HTTP requests on the configured port.
function startServer() {
  loadEnvironmentVariables();
  const app = createApp();
  const port = process.env.PORT || 3000;

  return app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = {
  createApp,
  loadEnvironmentVariables,
  startServer,
};
