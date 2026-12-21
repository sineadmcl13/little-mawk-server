const express = require('express')
const morgan = require('morgan')
const logger = require('../config/logging')

// Builds the Express app without starting it, so tests can drive it directly.
function createApp() {
  const app = express()

  // Send Morgan's access logs through the Winston logger and its transports
  const logStream = {
    write: (text) => logger.info(text.trim())
  }
  app.use(morgan('combined', { stream: logStream }))

  app.use('/', require('../routes/mockRoutes'))

  return app
}

module.exports = createApp
