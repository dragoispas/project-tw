export type WorldConfig = {
  version: number
  productionPerVillagerPerHour: {
    food: number
    wood: number
    stone: number
    iron: number
  }
  foodUpkeepPerVillagerPerHour: number
  constructionSpeed: number
  productionSpeed: number
}
