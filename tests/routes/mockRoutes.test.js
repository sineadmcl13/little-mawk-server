const request = require('supertest')
const { expect } = require('chai')
const createApp = require('../../services/app')

describe('mock routes', () => {
  const app = createApp()

  it('returns the response from the default rule', async () => {
    const res = await request(app).get('/anything')
    expect(res.status).to.equal(200)
    expect(res.text).to.equal('No rules provided. Return default 200 response')
  })

  it('handles nested paths', async () => {
    const res = await request(app).get('/api/v1/users/42')
    expect(res.status).to.equal(200)
  })
})
