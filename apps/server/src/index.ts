import Fastify from 'fastify'
import { clerkPlugin } from '@clerk/fastify'
import { healthRoutes } from './routes/health.js'
import { userRoutes } from './routes/users.js'
import { worldRoutes } from './routes/worlds.js'

const app = Fastify({ logger: true })
const port = Number(process.env.PORT ?? 3001)

await app.register(clerkPlugin)
await app.register(healthRoutes)
await app.register(userRoutes)
await app.register(worldRoutes)

await app.listen({ host: '0.0.0.0', port })
