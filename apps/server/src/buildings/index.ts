import { withTransaction } from '../db.js'
import { readPopulation, setVillagers } from '../settlements/queries.js'
import { databaseBuildingKind } from './catalog.js'
import {
  constructionRefund,
  isBuildingKind,
  levelCap,
  levelCost,
  storageCapacity,
  villagersAtHeadquarters,
} from './helpers.js'
import {
  buildingLevel,
  buildingProjects,
  cancelProject,
  completeProject,
  headquartersRows,
  insertProject,
  lockActiveProject,
  lockOwnedSettlement,
  lockProjectCost,
  lockResources,
  refundResources,
  saveProjectProgress,
  saveWorkers,
  setBuildingLevel,
  spendResources,
} from './queries.js'

export async function advanceConstruction(
  worldId: string,
  userId: string,
  constructionSpeed: number,
) {
  await withTransaction(async (client) => {
    // Lock the active projects so two reads cannot finish the same building.
    const projects = await buildingProjects(client, worldId, userId)

    for (const project of projects.rows) {
      const completed = Number(project.completed_worker_hours)
        + project.assigned_workers * Number(project.elapsed_hours) * constructionSpeed

      if (completed >= project.required_worker_hours) {
        // The level changes only when the worker-hours are finished.
        await setBuildingLevel(client, project.world_id, project.settlement_id, project.kind, project.target_level)
        await completeProject(client, project.id)
      } else {
        await saveProjectProgress(client, project.id, completed)
      }
    }

    const owned = await headquartersRows(client, worldId, userId)
    for (const settlement of owned.rows) {
      const granted = villagersAtHeadquarters(settlement.level)
      if (settlement.villagers < granted) {
        await setVillagers(client, settlement.id, granted)
      }
    }
  })
}

export async function startConstruction(
  worldId: string,
  userId: string,
  settlementId: string,
  kind: string,
) {
  if (!isBuildingKind(kind)) {
    throw new Error('Unknown building')
  }

  await withTransaction(async (client) => {
    try {
      const settlement = await lockOwnedSettlement(client, settlementId, worldId, userId)
      if (settlement.rows.length === 0) {
        throw new Error('Settlement not found')
      }

      const databaseKind = databaseBuildingKind[kind]
      const current = await buildingLevel(client, settlementId, databaseKind)
      const targetLevel = (current.rows[0]?.level ?? 0) + 1
      if (targetLevel > levelCap(kind)) {
        throw new Error('That building is already at its highest level')
      }

      const cost = levelCost(kind, targetLevel)
      const resources = await lockResources(client, settlementId)
      const stored = resources.rows[0]
      if (!stored || stored.wood < cost.wood || stored.stone < cost.stone || stored.iron < cost.iron) {
        throw new Error(
          `Not enough resources. This costs ${cost.wood} wood, ${cost.stone} stone, and ${cost.iron} iron`,
        )
      }

      await spendResources(client, settlementId, cost.wood, cost.stone, cost.iron)
      // Zero workers pauses the project. Other projects keep their own workers.
      await insertProject(
        client,
        worldId,
        settlementId,
        databaseKind,
        targetLevel,
        cost.wood,
        cost.stone,
        cost.iron,
        cost.workerHours,
      )
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new Error('That building is already under construction')
      }
      throw error
    }
  })
}

export async function assignConstructionWorkers(
  worldId: string,
  userId: string,
  settlementId: string,
  projectId: string,
  assignedWorkers: number,
) {
  if (!Number.isInteger(assignedWorkers) || assignedWorkers < 0) {
    throw new Error('Construction workers must be a whole number')
  }

  await withTransaction(async (client) => {
    const project = await lockActiveProject(client, projectId, settlementId, worldId, userId)
    if (project.rows.length === 0) {
      throw new Error('Construction project not found')
    }

    const population = await readPopulation(client, settlementId, worldId, userId, projectId)
    const row = population.rows[0]
    if (!row) {
      throw new Error('Settlement not found')
    }
    if (row.resource_villagers + row.construction_workers + assignedWorkers > row.villagers) {
      throw new Error('Not enough free villagers')
    }

    await saveWorkers(client, projectId, assignedWorkers)
  })
}

export async function cancelConstruction(
  worldId: string,
  userId: string,
  settlementId: string,
  projectId: string,
) {
  await withTransaction(async (client) => {
    const project = await lockProjectCost(client, projectId, settlementId, worldId, userId)
    if (project.rows.length === 0) {
      throw new Error('That construction is no longer active')
    }

    const warehouse = await buildingLevel(client, settlementId, 'warehouse')
    const cap = storageCapacity('warehouse', warehouse.rows[0]?.level ?? 0)
    const refund = constructionRefund(
      project.rows[0].wood_cost,
      project.rows[0].stone_cost,
      project.rows[0].iron_cost,
      Number(project.rows[0].completed_worker_hours),
      project.rows[0].required_worker_hours,
    )

    await refundResources(client, settlementId, refund.wood, refund.stone, refund.iron, cap)
    await cancelProject(client, projectId)
  })
}

function isUniqueViolation(error: unknown) {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === '23505'
}
