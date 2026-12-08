import type { Settlement } from '@game/contracts'

export type SettlementRow = Omit<Settlement, 'foodPerHour' | 'productionPerHour' | 'constructionSpeed' | 'productionSpeed' | 'upgradeCosts' | 'benefits' | 'nextBenefits' | 'troopOffers'> & {
  housed_upkeep: number
}
