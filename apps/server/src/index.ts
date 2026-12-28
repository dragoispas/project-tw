import Fastify from 'fastify'
import type { FastifyInstance } from 'fastify'
import { clerkPlugin } from '@clerk/fastify'
import { buildingRoutes } from './buildings/routes.js'
import { healthRoutes } from './health.js'
import { mapRoutes } from './map/routes.js'
import { recruitmentRoutes } from './recruitment/routes.js'
import { settlementRoutes } from './settlements/routes.js'
import { unitRoutes } from './units/routes.js'
import { registerPlayer } from './users/index.js'
import { userRoutes } from './users/routes.js'
import { worldRoutes } from './worlds/routes.js'

const app = Fastify({ logger: true })
const port = Number(process.env.PORT ?? 3001)

async function signedInRoutes(app: FastifyInstance) {
  registerPlayer(app)
  userRoutes(app)
  worldRoutes(app)
  settlementRoutes(app)
  buildingRoutes(app)
  recruitmentRoutes(app)
  mapRoutes(app)
  unitRoutes(app)
}

await app.register(clerkPlugin)
await app.register(healthRoutes)
await app.register(signedInRoutes)

await app.listen({ host: '0.0.0.0', port })
