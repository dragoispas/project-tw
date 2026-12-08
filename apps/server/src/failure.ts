import type { FastifyReply, FastifyRequest } from 'fastify'
import pg from 'pg'

export function sendFailure(request: FastifyRequest, reply: FastifyReply, error: unknown, fallback: string) {
  if (error instanceof pg.DatabaseError) {
    request.log.error(error)
    return reply.code(500).send({ error: fallback })
  }

  const message = error instanceof Error ? error.message : fallback
  return reply.code(400).send({ error: message })
}
