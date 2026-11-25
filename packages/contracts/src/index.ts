export type Health = {
  status: string
}

export type World = {
  id: string
  name: string
}

export type VillagerJob = 'food' | 'wood' | 'stone' | 'iron' | 'gold'

export type Villagers = {
  total: number
  free: number
  food: number
  wood: number
  stone: number
  iron: number
  gold: number
}

export type VillagerAssignments = Pick<Villagers, VillagerJob>

export type Settlement = {
  id: string
  name: string
  food: number 
  wood: number
  stone: number
  iron: number
  gold: number
  granaryCapacity: number
  warehouseCapacity: number
  goldReserve: number
  foodPerHour: number
  villagers: Villagers
}