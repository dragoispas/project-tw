import type { BuildingKind, BuildingLevel } from './types.js'

export const databaseBuildingKind: Record<BuildingKind, string> = {
  headquarters: 'headquarters',
  warehouse: 'warehouse',
  granary: 'granary',
  farm: 'farm',
  lumber: 'lumber',
  quarry: 'quarry',
  ironMine: 'iron_mine',
  barracks: 'barracks',
  archeryRange: 'archery_range',
  stable: 'stable',
  siegeWorkshop: 'siege_workshop',
}

export const levels: Record<BuildingKind, BuildingLevel[]> = {
  headquarters: [
    { wood: 600, stone: 800, iron: 100, workerHours: 400, villagerGrant: 0 },
    { wood: 1200, stone: 1800, iron: 300, workerHours: 900, villagerGrant: 5 },
    { wood: 2600, stone: 4200, iron: 800, workerHours: 1900, villagerGrant: 10 },
    { wood: 5600, stone: 9500, iron: 2000, workerHours: 4200, villagerGrant: 15 },
    { wood: 12000, stone: 21000, iron: 5000, workerHours: 9500, villagerGrant: 20 },
  ],
  farm: [
    { wood: 250, stone: 100, iron: 20, workerHours: 100, outputMultiplier: 100 },
    { wood: 500, stone: 200, iron: 50, workerHours: 220, outputMultiplier: 125 },
    { wood: 1000, stone: 450, iron: 120, workerHours: 500, outputMultiplier: 150 },
    { wood: 2200, stone: 1000, iron: 300, workerHours: 1100, outputMultiplier: 175 },
    { wood: 4800, stone: 2200, iron: 700, workerHours: 2500, outputMultiplier: 200 },
  ],
  lumber: [
    { wood: 300, stone: 80, iron: 60, workerHours: 120, outputMultiplier: 100 },
    { wood: 600, stone: 180, iron: 140, workerHours: 260, outputMultiplier: 125 },
    { wood: 1300, stone: 400, iron: 320, workerHours: 600, outputMultiplier: 150 },
    { wood: 2800, stone: 900, iron: 750, workerHours: 1350, outputMultiplier: 175 },
    { wood: 6000, stone: 1900, iron: 1700, workerHours: 3000, outputMultiplier: 200 },
  ],
  quarry: [
    { wood: 250, stone: 150, iron: 80, workerHours: 140, outputMultiplier: 100 },
    { wood: 550, stone: 350, iron: 180, workerHours: 320, outputMultiplier: 125 },
    { wood: 1200, stone: 800, iron: 420, workerHours: 720, outputMultiplier: 150 },
    { wood: 2600, stone: 1800, iron: 950, workerHours: 1600, outputMultiplier: 175 },
    { wood: 5600, stone: 4000, iron: 2100, workerHours: 3600, outputMultiplier: 200 },
  ],
  ironMine: [
    { wood: 300, stone: 180, iron: 100, workerHours: 160, outputMultiplier: 100 },
    { wood: 650, stone: 400, iron: 240, workerHours: 360, outputMultiplier: 125 },
    { wood: 1400, stone: 900, iron: 550, workerHours: 820, outputMultiplier: 150 },
    { wood: 3000, stone: 2000, iron: 1250, workerHours: 1850, outputMultiplier: 175 },
    { wood: 6500, stone: 4500, iron: 2800, workerHours: 4200, outputMultiplier: 200 },
  ],
  warehouse: [
    { wood: 300, stone: 300, iron: 50, workerHours: 150, storageCapacity: 5000 },
    { wood: 500, stone: 450, iron: 80, workerHours: 240, storageCapacity: 8250 },
    { wood: 800, stone: 700, iron: 130, workerHours: 380, storageCapacity: 13613 },
    { wood: 1300, stone: 1100, iron: 220, workerHours: 600, storageCapacity: 22461 },
    { wood: 2100, stone: 1800, iron: 350, workerHours: 950, storageCapacity: 37061 },
    { wood: 3400, stone: 2900, iron: 560, workerHours: 1500, storageCapacity: 61151 },
    { wood: 5500, stone: 4700, iron: 900, workerHours: 2400, storageCapacity: 100899 },
    { wood: 8900, stone: 7600, iron: 1450, workerHours: 3800, storageCapacity: 166483 },
    { wood: 14400, stone: 12300, iron: 2350, workerHours: 6100, storageCapacity: 274697 },
    { wood: 23300, stone: 19900, iron: 3800, workerHours: 9800, storageCapacity: 453250 },
  ],
  granary: [
    { wood: 350, stone: 200, iron: 30, workerHours: 140, storageCapacity: 5000 },
    { wood: 560, stone: 320, iron: 50, workerHours: 220, storageCapacity: 8250 },
    { wood: 900, stone: 520, iron: 80, workerHours: 350, storageCapacity: 13613 },
    { wood: 1450, stone: 840, iron: 130, workerHours: 560, storageCapacity: 22461 },
    { wood: 2350, stone: 1360, iron: 210, workerHours: 900, storageCapacity: 37061 },
    { wood: 3800, stone: 2200, iron: 340, workerHours: 1450, storageCapacity: 61151 },
    { wood: 6150, stone: 3560, iron: 550, workerHours: 2350, storageCapacity: 100899 },
    { wood: 9950, stone: 5770, iron: 890, workerHours: 3800, storageCapacity: 166483 },
    { wood: 16100, stone: 9350, iron: 1440, workerHours: 6150, storageCapacity: 274697 },
    { wood: 26100, stone: 15150, iron: 2330, workerHours: 9950, storageCapacity: 453250 },
  ],
  barracks: [
    { wood: 500, stone: 300, iron: 150, workerHours: 250, recruitmentSpeed: 100 },
    { wood: 1000, stone: 650, iron: 350, workerHours: 550, recruitmentSpeed: 125 },
    { wood: 2100, stone: 1400, iron: 800, workerHours: 1200, recruitmentSpeed: 150 },
    { wood: 4500, stone: 3000, iron: 1800, workerHours: 2600, recruitmentSpeed: 175 },
    { wood: 9600, stone: 6500, iron: 4000, workerHours: 5700, recruitmentSpeed: 200 },
  ],
  archeryRange: [
    { wood: 600, stone: 250, iron: 100, workerHours: 240, recruitmentSpeed: 100 },
    { wood: 1200, stone: 550, iron: 230, workerHours: 520, recruitmentSpeed: 125 },
    { wood: 2500, stone: 1200, iron: 520, workerHours: 1150, recruitmentSpeed: 150 },
    { wood: 5300, stone: 2600, iron: 1150, workerHours: 2500, recruitmentSpeed: 175 },
    { wood: 11300, stone: 5600, iron: 2500, workerHours: 5500, recruitmentSpeed: 200 },
  ],
  stable: [
    { wood: 800, stone: 450, iron: 250, workerHours: 350, recruitmentSpeed: 100 },
    { wood: 1650, stone: 950, iron: 550, workerHours: 750, recruitmentSpeed: 125 },
    { wood: 3500, stone: 2050, iron: 1250, workerHours: 1650, recruitmentSpeed: 150 },
    { wood: 7500, stone: 4400, iron: 2800, workerHours: 3600, recruitmentSpeed: 175 },
    { wood: 16000, stone: 9500, iron: 6200, workerHours: 7900, recruitmentSpeed: 200 },
  ],
  siegeWorkshop: [
    { wood: 1400, stone: 800, iron: 700, workerHours: 700, recruitmentSpeed: 100 },
    { wood: 2900, stone: 1700, iron: 1500, workerHours: 1500, recruitmentSpeed: 125 },
    { wood: 6100, stone: 3600, iron: 3300, workerHours: 3300, recruitmentSpeed: 150 },
    { wood: 12800, stone: 7600, iron: 7200, workerHours: 7200, recruitmentSpeed: 175 },
    { wood: 27000, stone: 16000, iron: 15500, workerHours: 15500, recruitmentSpeed: 200 },
  ],
}

export const startingVillagers = 10

export const minimumConstructionRefundPercent = 50
