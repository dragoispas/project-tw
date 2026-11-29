import type { VillagerAssignments } from '@game/contracts'
import type { FastifyInstance } from 'fastify'
import { getAuth } from '@clerk/fastify'
import { assignConstructionWorkers, cancelConstruction, startConstruction } from '../construction.js'
import { startRecruitment } from '../recruitment.js'
import { assignVillagers, ensureSettlement, listSettlements } from '../settlements.js'
import { commandUnit, createUnit, dismissUnit, dissolveUnit, listReports, listUnits, retreatUnit, setRetreatOnAttack, setUnitHousing, supplyUnit } from '../units.js'
import { listMap } from '../placement.js'
import { findOrCreateUser } from '../users.js'
import { getWorldConfig, listWorlds, setTestSpeed } from '../worlds.js'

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

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/map', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await ensureSettlement(request.params.worldId, user.id)
    return listMap(request.params.worldId, user.id)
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

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/units', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    const config = await getWorldConfig(request.params.worldId)
    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string }
    Body: {
      settlementId?: string
      name?: string
      troops?: Record<string, unknown>
      food?: number
    }
  }>('/worlds/:worldId/units', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await createUnit(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.body.settlementId ?? '',
        request.body.name ?? '',
        request.body.troops ?? {},
        request.body.food ?? 0,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid unit'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: {
      troops?: Record<string, unknown>
      food?: number
    }
  }>('/worlds/:worldId/units/:unitId/dissolve', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await dissolveUnit(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.troops ?? {},
        request.body.food ?? 0,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid dissolve'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { food?: number }
  }>('/worlds/:worldId/units/:unitId/supply', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await listSettlements(request.params.worldId, user.id)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await supplyUnit(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.food ?? Number.NaN,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid food supply'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { housed?: boolean }
  }>('/worlds/:worldId/units/:unitId/housing', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    await listSettlements(request.params.worldId, user.id)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await setUnitHousing(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.housed === true,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid housing'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { retreatOnAttack?: boolean }
  }>('/worlds/:worldId/units/:unitId/retreat-on-attack', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await setRetreatOnAttack(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.retreatOnAttack === true,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid retreat setting'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { order?: string, destinationSettlementId?: string, returnSettlementId?: string | null }
  }>('/worlds/:worldId/units/:unitId/command', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    const config = await getWorldConfig(request.params.worldId)
    const order = request.body.order
    if (order !== 'support' && order !== 'attack') {
      return reply.code(400).send({ error: 'Choose support or attack' })
    }

    try {
      await commandUnit(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.params.unitId,
        {
          order,
          destinationSettlementId: request.body.destinationSettlementId ?? '',
          returnSettlementId: request.body.returnSettlementId || null,
        },
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid order'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
  }>('/worlds/:worldId/units/:unitId/retreat', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await retreatUnit(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.params.unitId,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid retreat'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
  }>('/worlds/:worldId/units/:unitId/dismiss', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await dismissUnit(
        request.params.worldId,
        user.id,
        config.productionSpeed,
        request.params.unitId,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid return'
      return reply.code(400).send({ error: message })
    }

    return listUnits(request.params.worldId, user.id, config.productionSpeed)
  })

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/reports', async (request, reply) => {
    const { isAuthenticated, userId } = getAuth(request)

    if (!isAuthenticated || !userId) {
      return reply.code(401).send({ error: 'Not signed in' })
    }

    const user = await findOrCreateUser(userId)
    return listReports(request.params.worldId, user.id)
  })
}
