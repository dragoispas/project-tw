import Fastify from 'fastify';
import { clerkPlugin, getAuth } from '@clerk/fastify'
import { resourceLimits } from 'node:worker_threads';
import pg from 'pg';
import type { World, Settlement } from '@game/contracts'

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if(!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}

const db = new Pool({ connectionString: databaseUrl })
const app = Fastify({ logger: true});
const port = Number(process.env.PORT ?? 3001);

await app.register(clerkPlugin)

async function findOrCreateUser(clerkUserId: string) {
  const result = await db.query<{ id: string; clerkUserId: string }>(
    `INSERT INTO users (clerk_user_id)
     VALUES ($1)
     ON CONFLICT (clerk_user_id)
     DO UPDATE SET clerk_user_id = EXCLUDED.clerk_user_id
     RETURNING id, clerk_user_id AS "clerkUserId"`,
    [clerkUserId],
  )
  return result.rows[0]
}

app.get('/health', async () => {
  return { status: 'ok' };
})

app.get('/worlds', async (request, reply) => {
  const { isAuthenticated, userId } = getAuth(request)
  if (!isAuthenticated || !userId) {
    return reply.code(401).send({ error: 'Not signed in' })
  }

  const result = await db.query<World>(
    'SELECT id, name FROM worlds ORDER BY created_at',
  );

  return result.rows;
})

app.get<{ Params: { worldId: string }}>('/worlds/:worldId/settlements', async (request, reply) => {
  const { isAuthenticated, userId } = getAuth(request)
  if (!isAuthenticated || !userId) {
    return reply.code(401).send({ error: 'Not signed in' })
  }

  const user = await findOrCreateUser(userId)

  const result = await db.query<Settlement>(
    `SELECT id, name
     FROM settlements
     WHERE world_id = $1
     AND owner_user_id = $2
     ORDER BY created_at`,
     [request.params.worldId, user.id],
  );

  return result.rows;
})

app.get('/me', async (request, reply) => {
  const { isAuthenticated, userId } = getAuth(request)
  if (!isAuthenticated || !userId) {
    return reply.code(401).send({ error: 'Not signed in' })
  }
  return findOrCreateUser(userId)
})

await app.listen({ host: '0.0.0.0', port });
