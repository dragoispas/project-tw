import type { FastifyInstance } from 'fastify'
import { sendFailure } from '../failure.js'
import { listSettlements } from '../settlements/index.js'
import { listWorlds, setTestSpeed } from './index.js'

export function worldRoutes(app: FastifyInstance) {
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
}
