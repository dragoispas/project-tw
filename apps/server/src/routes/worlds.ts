import type { VillagerAssignments } from '@game/contracts'
import type { FastifyInstance } from 'fastify'
import { assignConstructionWorkers, cancelConstruction, startConstruction } from '../construction.js'
import { registerPlayer, sendFailure } from '../http.js'
import { listMap } from '../placement.js'
import { startRecruitment } from '../recruitment.js'
import { assignVillagers, ensureSettlement, listSettlements } from '../settlements.js'
import { commandUnit, createUnit, dismissUnit, dissolveUnit, listReports, listUnits, retreatUnit, setRetreatOnAttack, setUnitHousing, supplyUnit } from '../units.js'
import { getWorldConfig, listWorlds, setTestSpeed } from '../worlds.js'

export async function worldRoutes(app: FastifyInstance) {
  registerPlayer(app)

  app.get('/worlds', async () => {
    return listWorlds()
  })

  app.post<{
    Params: { worldId: string }
    Body: { speed?: number }
  }>('/worlds/:worldId/test-speed', async (request, reply) => {
    try {
      await setTestSpeed(request.params.worldId, request.body.speed ?? Number.NaN)
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid test speed')
    }

    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/settlements', async (request) => {
    await ensureSettlement(request.params.worldId, request.gameUser.id)
    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/map', async (request) => {
    await ensureSettlement(request.params.worldId, request.gameUser.id)
    return listMap(request.params.worldId, request.gameUser.id)
  })

  app.post<{
    Params: { worldId: string; settlementId: string }
    Body: VillagerAssignments
  }>('/worlds/:worldId/settlements/:settlementId/assignments', async (request, reply) => {
    try {
      await assignVillagers(
        request.params.worldId,
        request.gameUser.id,
        request.params.settlementId,
        request.body,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid assignment')
    }

    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.post<{
    Params: { worldId: string, settlementId: string }
    Body: { kind?: string }
  }>('/worlds/:worldId/settlements/:settlementId/projects', async (request, reply) => {
    await listSettlements(request.params.worldId, request.gameUser.id)

    try {
      await startConstruction(
        request.params.worldId,
        request.gameUser.id,
        request.params.settlementId,
        request.body.kind ?? '',
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid construction')
    }

    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.post<{
    Params: { worldId: string, settlementId: string, projectId: string }
    Body: { assignedWorkers?: number }
  }>('/worlds/:worldId/settlements/:settlementId/projects/:projectId/workers', async (request, reply) => {
    await listSettlements(request.params.worldId, request.gameUser.id)

    try {
      await assignConstructionWorkers(
        request.params.worldId,
        request.gameUser.id,
        request.params.settlementId,
        request.params.projectId,
        request.body.assignedWorkers ?? Number.NaN,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid construction workers')
    }

    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.post<{
    Params: { worldId: string, settlementId: string, projectId: string }
  }>('/worlds/:worldId/settlements/:settlementId/projects/:projectId/cancel', async (request, reply) => {
    await listSettlements(request.params.worldId, request.gameUser.id)

    try {
      await cancelConstruction(
        request.params.worldId,
        request.gameUser.id,
        request.params.settlementId,
        request.params.projectId,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid cancellation')
    }

    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.post<{
    Params: { worldId: string, settlementId: string }
    Body: { kind?: string }
  }>('/worlds/:worldId/settlements/:settlementId/recruitment', async (request, reply) => {
    await listSettlements(request.params.worldId, request.gameUser.id)

    try {
      await startRecruitment(
        request.params.worldId,
        request.gameUser.id,
        request.params.settlementId,
        request.body.kind ?? '',
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid recruitment')
    }

    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/units', async (request) => {
    const config = await getWorldConfig(request.params.worldId)
    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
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
    const config = await getWorldConfig(request.params.worldId)

    try {
      await createUnit(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.body.settlementId ?? '',
        request.body.name ?? '',
        request.body.troops ?? {},
        request.body.food ?? 0,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid unit')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: {
      troops?: Record<string, unknown>
      food?: number
    }
  }>('/worlds/:worldId/units/:unitId/dissolve', async (request, reply) => {
    const config = await getWorldConfig(request.params.worldId)

    try {
      await dissolveUnit(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.troops ?? {},
        request.body.food ?? 0,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid dissolve')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { food?: number }
  }>('/worlds/:worldId/units/:unitId/supply', async (request, reply) => {
    await listSettlements(request.params.worldId, request.gameUser.id)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await supplyUnit(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.food ?? Number.NaN,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid food supply')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { housed?: boolean }
  }>('/worlds/:worldId/units/:unitId/housing', async (request, reply) => {
    await listSettlements(request.params.worldId, request.gameUser.id)
    const config = await getWorldConfig(request.params.worldId)

    try {
      await setUnitHousing(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.housed === true,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid housing')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { retreatOnAttack?: boolean }
  }>('/worlds/:worldId/units/:unitId/retreat-on-attack', async (request, reply) => {
    const config = await getWorldConfig(request.params.worldId)

    try {
      await setRetreatOnAttack(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.params.unitId,
        request.body.retreatOnAttack === true,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid retreat setting')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
    Body: { order?: string, destinationSettlementId?: string, returnSettlementId?: string | null }
  }>('/worlds/:worldId/units/:unitId/command', async (request, reply) => {
    const config = await getWorldConfig(request.params.worldId)
    const order = request.body.order
    if (order !== 'support' && order !== 'attack') {
      return reply.code(400).send({ error: 'Choose support or attack' })
    }

    try {
      await commandUnit(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.params.unitId,
        {
          order,
          destinationSettlementId: request.body.destinationSettlementId ?? '',
          returnSettlementId: request.body.returnSettlementId || null,
        },
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid order')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
  }>('/worlds/:worldId/units/:unitId/retreat', async (request, reply) => {
    const config = await getWorldConfig(request.params.worldId)

    try {
      await retreatUnit(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.params.unitId,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid retreat')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.post<{
    Params: { worldId: string, unitId: string }
  }>('/worlds/:worldId/units/:unitId/dismiss', async (request, reply) => {
    const config = await getWorldConfig(request.params.worldId)

    try {
      await dismissUnit(
        request.params.worldId,
        request.gameUser.id,
        config.productionSpeed,
        request.params.unitId,
      )
    } catch (error) {
      return sendFailure(request, reply, error, 'Invalid return')
    }

    return listUnits(request.params.worldId, request.gameUser.id, config.productionSpeed)
  })

  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/reports', async (request) => {
    return listReports(request.params.worldId, request.gameUser.id)
  })
}
