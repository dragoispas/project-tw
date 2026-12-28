import type { FastifyInstance } from 'fastify'
import { ensureSettlement } from '../settlements/index.js'
import { listMap } from './index.js'

export function mapRoutes(app: FastifyInstance) {
  app.get<{ Params: { worldId: string } }>('/worlds/:worldId/map', async (request) => {
    await ensureSettlement(request.params.worldId, request.gameUser.id)
    return listMap(request.params.worldId, request.gameUser.id)
  })
}
