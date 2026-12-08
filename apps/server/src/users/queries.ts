import { db } from '../db.js'
import type { GameUser } from './types.js'

// Finds the game user for this Clerk id, or creates one on the first sign-in.
export async function findOrCreateUser(clerkUserId: string) {
  const result = await db.query<GameUser>(
    `INSERT INTO users (clerk_user_id)
     VALUES ($1)
     ON CONFLICT (clerk_user_id)
     DO UPDATE SET clerk_user_id = EXCLUDED.clerk_user_id
     RETURNING id, clerk_user_id AS "clerkUserId"`,
    [clerkUserId],
  )

  return result.rows[0]
}
