import type { VillagerAssignments } from '@game/contracts'
import type { FastifyInstance } from 'fastify'
import { getAuth } from '@clerk/fastify'
import { assignConstructionWorkers, cancelConstruction, startConstruction } from '../construction.js'
import { startRecruitment } from '../recruitment.js'
import { assignVillagers, ensureSettlement, listSettlements } from '../settlements.js'
import { findOrCreateUser } from '../users.js'
import { listWorlds, setTestSpeed } from '../worlds.js'

export async function worldRoutes(app: FastifyInstance) {
  app.get('/worlds', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    return listWorlds()
  })

  app.post<{
    Params: { worldId: string }
    Body: { speed?: number }
  }>('/worlds/:worldId/test-speed', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)

    try {
      await setTestSpeed(request.params.worldId, request.body.speed ?? Number.NaN)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid test speed'
      return reply.code(400).send({ error: message })
    }

    return listSettlements(request.params.worldId, user.id)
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

  app.post<{
    Params: { worldId: string, settlementId: string }
    Body: { kind?: string }
  }>('/worlds/:worldId/settlements/:settlementId/projects', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await listSettlements(request.params.worldId, user.id)

    try {
      await startConstruction(
        request.params.worldId,
        user.id,
        request.params.settlementId,
        request.body.kind ?? '',
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid construction'
      return reply.code(400).send({ error: message })
    }

    return listSettlements(request.params.worldId, user.id)
  })

  app.post<{
    Params: { worldId: string, settlementId: string, projectId: string }
    Body: { assignedWorkers?: number }
  }>('/worlds/:worldId/settlements/:settlementId/projects/:projectId/workers', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await listSettlements(request.params.worldId, user.id)

    try {
      await assignConstructionWorkers(
        request.params.worldId,
        user.id,
        request.params.settlementId,
        request.params.projectId,
        request.body.assignedWorkers ?? Number.NaN,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid construction workers'
      return reply.code(400).send({ error: message })
    }

    return listSettlements(request.params.worldId, user.id)
  })

  app.post<{
    Params: { worldId: string, settlementId: string, projectId: string }
  }>('/worlds/:worldId/settlements/:settlementId/projects/:projectId/cancel', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await listSettlements(request.params.worldId, user.id)

    try {
      await cancelConstruction(
        request.params.worldId,
        user.id,
        request.params.settlementId,
        request.params.projectId,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid cancellation'
      return reply.code(400).send({ error: message })
    }

    return listSettlements(request.params.worldId, user.id)
  })

  app.post<{
    Params: { worldId: string, settlementId: string }
    Body: { kind?: string }
  }>('/worlds/:worldId/settlements/:settlementId/recruitment', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await listSettlements(request.params.worldId, user.id)

    try {
      await startRecruitment(
        request.params.worldId,
        user.id,
        request.params.settlementId,
        request.body.kind ?? '',
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid recruitment'
      return reply.code(400).send({ error: message })
    }

    return listSettlements(request.params.worldId, user.id)
  })
}
