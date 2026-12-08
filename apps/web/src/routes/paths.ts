export const paths = {
  map: '/map',
  settlements: '/settlements',
  settlement: (id: string) => `/settlements/${id}`,
  account: '/account',
  world: '/world',
} as const
