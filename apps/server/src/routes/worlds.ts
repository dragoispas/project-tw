import type { VillagerAssignments } from '@game/contracts'
import type { FastifyInstance } from 'fastify'
import { getAuth } from '@clerk/fastify'
import { assignVillagers, ensureSettlement, listSettlements } from '../settlements.js'
import { findOrCreateUser } from '../users.js'
import { listWorlds } from '../worlds.js'

export async function worldRoutes(app: FastifyInstance) {
  app.get('/worlds', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    return listWorlds()
  })

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/settlements', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await ensureSettlement(request.params.worldId, user.id)
    return listSettlements(request.params.worldId, user.id)
  })

  app.post<{
    Params: { worldId: string; settlementId: string }
    Body: VillagerAssignments
  }>('/worlds/:worldId/settlements/:settlementId/assignments', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)

    try {
      await assignVillagers(
        request.params.worldId,
        user.id,
        request.params.settlementId,
        request.body,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid assignment'
      return reply.code(400).send({ error: message })
    }

    return listSettlements(request.params.worldId, user.id)
  })
}
