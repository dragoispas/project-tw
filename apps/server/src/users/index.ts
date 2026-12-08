import type { FastifyInstance } from 'fastify'
import { getAuth } from '@clerk/fastify'
import { findOrCreateUser } from './queries.js'
import './types.js'

export function registerPlayer(app: FastifyInstance) {
  app.addHook('preHandler', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    if (!user) {
      return reply.code(500).send({ error: 'Could not sign you in' })
    }
    request.gameUser = user
  })
}
