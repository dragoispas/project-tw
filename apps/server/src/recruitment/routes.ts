import type { FastifyInstance } from 'fastify'
import { listSettlements } from '../settlements/index.js'
import { sendFailure } from '../failure.js'
import { startRecruitment } from './index.js'

export function recruitmentRoutes(app: FastifyInstance) {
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
}
