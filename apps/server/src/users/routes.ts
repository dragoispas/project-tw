import type { FastifyInstance } from 'fastify'

export function userRoutes(app: FastifyInstance) {
  app.get('/me', async (request) => {
    return request.gameUser
  })
}
