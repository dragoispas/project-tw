import type { FastifyReply, FastifyRequest, FastifyInstance } from 'fastify'
import { getAuth } from '@clerk/fastify'
import pg from 'pg'
import { findOrCreateUser } from './users.js'

export type GameUser = {
  id: string
  clerkUserId: string
}

declare module 'fastify' {
  interface FastifyRequest {
    gameUser: GameUser
  }
}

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

export function sendFailure(request: FastifyRequest, reply: FastifyReply, error: unknown, fallback: string) {
  if (error instanceof pg.DatabaseError) {
    request.log.error(error)
    return reply.code(500).send({ error: fallback })
  }

  const message = error instanceof Error ? error.message : fallback
  return reply.code(400).send({ error: message })
}