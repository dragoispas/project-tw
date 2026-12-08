import type { FastifyInstance } from 'fastify'
import { listSettlements } from '../settlements/index.js'
import { sendFailure } from '../failure.js'
import { assignConstructionWorkers, cancelConstruction, startConstruction } from './index.js'

export function buildingRoutes(app: FastifyInstance) {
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
}
