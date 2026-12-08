import type { VillagerAssignments } from '@game/contracts'
import type { FastifyInstance } from 'fastify'
import { sendFailure } from '../failure.js'
import { assignResourceVillagers, ensureSettlement, listSettlements } from './index.js'

export function settlementRoutes(app: FastifyInstance) {
  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/settlements', async (request) => {
    await ensureSettlement(request.params.worldId, request.gameUser.id)
    return listSettlements(request.params.worldId, request.gameUser.id)
  })

  app.post<{
    Params: { worldId: string; settlementId: string }
    Body: VillagerAssignments
  }>('/worlds/:worldId/settlements/:settlementId/assignments', async (request, reply) => {
    try {
      await assignResourceVillagers(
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
}
