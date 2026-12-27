export const paths = {
  map: '/map',
  settlements: '/settlements',
  settlement: (id: string) => `/settlements/${id}`,
  account: '/account',
  world: '/world',
  signIn: '/sign-in',
  signUp: '/sign-up',
} as const
