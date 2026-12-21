const createApp = require('./services/app')
const logger = require('./config/logging')

const port = process.env.PORT || 8080

createApp().listen(port, () => {
  logger.info(`Little Mawk Server listening at http://localhost:${port}`)
})
