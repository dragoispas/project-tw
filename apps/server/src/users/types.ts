export type GameUser = {
  id: string
  clerkUserId: string
}

declare module 'fastify' {
  interface FastifyRequest {
    gameUser: GameUser
  }
}
