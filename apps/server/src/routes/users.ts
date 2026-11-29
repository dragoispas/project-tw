import type { FastifyInstance } from 'fastify'
import { registerPlayer } from '../http.js'

export async function userRoutes(app: FastifyInstance) {
  registerPlayer(app)

  app.get('/me', async (request) => {
    return request.gameUser
  })
}
