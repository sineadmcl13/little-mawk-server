const express = require('express')
const mockRoutes = express.Router()
const rulesEngine = require('../services/rulesEngine')
const requestRules = rulesEngine.build()
const logger = require('../config/logging')

// Express 5 syntax: match every path
mockRoutes.get('/{*path}', async (req, res) => {
  logger.info(`Received request for ${req.path}`)
  const facts = {
    endpoint: req.path
  }

  try {
    const ruleResults = await requestRules.run(facts)

    ruleResults.failureResults.forEach(failureResult => {
      logger.debug(`Failed to match rule: ${failureResult.name}`)
    })

    if (ruleResults.results.length === 0) {
      logger.info(`No matching rules found for request: ${req.path}`)
      return res.status(500).send(`No matching rule found for ${req.path}`)
    }

    // Only one response can be sent, so the first matching rule wins
    const [match, ...others] = ruleResults.results
    others.forEach(result => logger.debug(`Also matched rule (ignored): ${result.name}`))

    logger.info(`Returning response from rule: ${match.name}`)
    return res.status(match.event.params.code).send(match.event.params.body)
  } catch (err) {
    logger.error(`Rules engine failed: ${err}`)
    return res.status(500).send('Internal error while evaluating rules')
  }
})

module.exports = mockRoutes
