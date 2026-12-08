import type { Hex } from './types.js'

export function hexDistance(a: Hex, b: Hex) {
  const dq = a.x - b.x
  const dr = a.y - b.y
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
}

export function nextHex(placed: Hex[]) {
  for (let radius = 0; radius < 1000; radius += 1) {
    for (let x = -radius; x <= radius; x += 1) {
      const rMin = Math.max(-radius, -x - radius)
      const rMax = Math.min(radius, -x + radius)
      for (let y = rMin; y <= rMax; y += 1) {
        const spot = { x, y }
        if (hexDistance(spot, { x: 0, y: 0 }) !== radius) continue
        if (placed.every((point) => hexDistance(spot, point) >= 2)) return spot
      }
    }
  }
  throw new Error('No room for a settlement')
}
