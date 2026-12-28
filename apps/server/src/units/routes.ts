import type { FastifyInstance } from 'fastify'
import { listSettlements } from '../settlements/index.js'
import { sendFailure } from '../failure.js'
import { getWorldConfig } from '../worlds/index.js'
import {
  commandUnit,
  createUnit,
  dismissUnit,
  dissolveUnit,
  listUnits,
  retreatUnit,
  setUnitHousing,
  supplyUnit,
} from './index.js'

export function unitRoutes(app: FastifyInstance) {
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
    Body: { order?: string, destinationSettlementId?: string, returnSettlementId?: string | null }
  }>('/worlds/:worldId/units/:unitId/command', async (request, reply) => {
    const config = await getWorldConfig(request.params.worldId)
    const order = request.body.order
    if (order !== 'support') {
      return reply.code(400).send({ error: 'Choose support' })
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
}
