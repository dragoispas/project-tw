import type { FastifyInstance } from 'fastify'
import { getAuth } from '@clerk/fastify'
import { findOrCreateUser } from '../users.js'

export async function userRoutes(app: FastifyInstance) {
  app.get('/me', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    return findOrCreateUser(userId)
  })
}
