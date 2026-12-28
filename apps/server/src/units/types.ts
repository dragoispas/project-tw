export type SupplyRow = {
  id: string
  name: string
  stationed_settlement_id: string | null
  food_supply: number
  supply_updated_at: Date
  housed: boolean
}
