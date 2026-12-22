import { type FormEvent } from "react";
import type { Settlement, TroopKind } from "@game/contracts";
import { Button } from "@components/ui/buttons/button.js";
import { Input } from "@components/ui/inputs/input.js";
import { Checkbox } from "@components/ui/selection/checkbox.js";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@components/ui/overlays/tooltip.js";
import { useGame } from "@/game.js";
import {
  CommandForm,
  CreateUnitForm,
  benefitText,
  buildingLevels,
  completionText,
  durationText,
  granaryRunsOut,
  offerCost,
  placeById,
  supplyLasts,
  troopLabels,
  upkeepPerHour,
  villagerJobs,
} from "@/pieces.js";

export function SettlementLegacy({ settlement }: { settlement: Settlement }) {
  const game = useGame();
  const world = game.world;
  if (!world) return null;

  return (
    <>
      <div className="h-20"></div>
      <h1>{settlement.name}</h1>

      <h2>Resources</h2>
      <div>Villagers: {settlement.villagers.total}</div>
      <div>Free villagers: {settlement.villagers.free}</div>
      <div>
        Food: {settlement.food} / {settlement.granaryCapacity}
      </div>
      <div>Food per hour: {settlement.foodPerHour}</div>
      <div>{granaryRunsOut(settlement.food, settlement.foodPerHour)}</div>
      <div>
        Wood: {settlement.wood} / {settlement.warehouseCapacity} —{" "}
        {settlement.productionPerHour.wood} per hour
      </div>
      <div>
        Stone: {settlement.stone} / {settlement.warehouseCapacity} —{" "}
        {settlement.productionPerHour.stone} per hour
      </div>
      <div>
        Iron: {settlement.iron} / {settlement.warehouseCapacity} —{" "}
        {settlement.productionPerHour.iron} per hour
      </div>
      <h2>Garrison</h2>
      {(Object.entries(settlement.garrison) as [TroopKind, number][])
        .filter(([, count]) => count > 0)
        .map(([kind, count]) => (
          <div key={kind}>
            {troopLabels[kind]}: {count}
          </div>
        ))}
      <h2>Units</h2>
      {[
        ...game.units.filter(
          (unit) => unit.stationedSettlementId === settlement.id,
        ),
        ...game.hosted.filter(
          (unit) => unit.stationedSettlementId === settlement.id,
        ),
      ].map((unit) => {
        const guest = game.hosted.some((visitor) => visitor.id === unit.id);
        const rates = Object.fromEntries(
          settlement.troopOffers.map((offer) => [offer.kind, offer.foodUpkeep]),
        );
        const troopList = (Object.entries(unit.troops) as [TroopKind, number][])
          .filter(([, count]) => count > 0)
          .map(([kind, count]) => `${count} ${troopLabels[kind]}`)
          .join(", ");
        const supply = unit.housed
          ? "Housed, supply sealed."
          : supplyLasts(
              unit.foodSupply,
              upkeepPerHour(unit.troops, rates, settlement.productionSpeed),
            );
        return (
          <article key={unit.id} className="unit-card">
            <h3>{unit.name}</h3>
            <p>{guest ? "Not yours" : "Yours"}</p>
            <p>{troopList || "No troops"}</p>
            <p>
              {unit.foodSupply} food. {supply}
            </p>
            {game.orderNotice?.unitId === unit.id &&
              game.orderNotice.tone === "error" && (
                <p role="alert">{game.orderNotice.text}</p>
              )}
            <div className="unit-line">
              <form
                className="unit-line"
                method="post"
                action={`/worlds/${world.id}/units/${unit.id}/supply`}
                aria-label={`Add food to ${unit.name}`}
                onSubmit={(event: FormEvent<HTMLFormElement>) => {
                  event.preventDefault();
                  const amount = Number(
                    new FormData(event.currentTarget).get("food") ?? 0,
                  );
                  game.addUnitFood(world.id, unit.id, amount);
                }}
              >
                <label htmlFor={`${unit.id}-food`}>Add food</label>
                <Input
                  id={`${unit.id}-food`}
                  name="food"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  required
                  className="w-20"
                />
                <Button type="submit" size="sm">
                  Add
                </Button>
              </form>
              <Checkbox
                id={`${unit.id}-house`}
                checked={unit.housed}
                onCheckedChange={(checked) =>
                  game.setHousing(world.id, unit.id, checked)
                }
              />
              <label htmlFor={`${unit.id}-house`}>House</label>
            </div>
            {guest ? (
              <div className="unit-line">
                {unit.returnSettlementId && (
                  <span>
                    Return to{" "}
                    {placeById(
                      unit.returnSettlementId,
                      unit.returnSettlementName,
                      game.mapSettlements,
                    )}
                  </span>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => game.dismissTroopUnit(world.id, unit.id)}
                >
                  Send back
                </Button>
              </div>
            ) : (
              <CommandForm
                formId={unit.id}
                action={`/worlds/${world.id}/units/${unit.id}/command`}
                stationedSettlementId={unit.stationedSettlementId}
                settlements={game.settlements}
                mapSettlements={game.mapSettlements}
                onSubmit={(form) =>
                  game.commandTroopUnit(world.id, unit.id, form)
                }
                actions={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => game.dissolveTroopUnit(world.id, unit)}
                  >
                    Dissolve
                  </Button>
                }
              />
            )}
          </article>
        );
      })}
      <CreateUnitForm
        formId={settlement.id}
        troops={(
          Object.entries(settlement.garrison) as [TroopKind, number][]
        ).filter(([, count]) => count > 0)}
        rates={Object.fromEntries(
          settlement.troopOffers.map((offer) => [offer.kind, offer.foodUpkeep]),
        )}
        productionSpeed={settlement.productionSpeed}
        onSubmit={(form) => game.createTroopUnit(world.id, settlement.id, form)}
      />
      <h2>Buildings</h2>
      <TooltipProvider>
        <div className="flex max-w-xl flex-col gap-2">
          {buildingLevels.map(([kind, label]) => {
            const project = settlement.projects.find(
              (item) => item.kind === kind,
            );
            const cost = settlement.upgradeCosts[kind];
            const nextBenefit = benefitText(settlement.nextBenefits[kind]);
            const name = `${label} ${settlement.buildings[kind]}`;
            return (
              <section key={kind} className="flex flex-col gap-1">
                <div className="building-row">
                  <h3>
                    {nextBenefit ? (
                      <Tooltip>
                        <TooltipTrigger type="button">{name}</TooltipTrigger>
                        <TooltipContent>Next: {nextBenefit}</TooltipContent>
                      </Tooltip>
                    ) : (
                      name
                    )}
                  </h3>
                  {cost && (
                    <span className="building-cost">
                      {cost.wood} wood, {cost.stone} stone, {cost.iron} iron,{" "}
                      {cost.workerHours} worker-hours
                    </span>
                  )}
                  <span className="building-action">
                    {cost && !project && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          game.startProject(world.id, settlement.id, kind)
                        }
                      >
                        Upgrade
                      </Button>
                    )}
                    {project && (
                      <span className="building-work">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            game.changeConstructionWorkers(
                              world.id,
                              settlement,
                              project.id,
                              -1,
                            )
                          }
                        >
                          -
                        </Button>
                        <span>{project.assignedWorkers}</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            game.changeConstructionWorkers(
                              world.id,
                              settlement,
                              project.id,
                              1,
                            )
                          }
                        >
                          +
                        </Button>
                        <span>
                          {completionText(
                            project,
                            settlement.constructionSpeed,
                          )}
                        </span>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                              />
                            }
                            onClick={() =>
                              game.cancelProject(
                                world.id,
                                settlement.id,
                                project.id,
                              )
                            }
                          >
                            Cancel
                          </TooltipTrigger>
                          <TooltipContent>
                            Returns {project.refund.wood} wood,{" "}
                            {project.refund.stone} stone, {project.refund.iron}{" "}
                            iron
                          </TooltipContent>
                        </Tooltip>
                      </span>
                    )}
                  </span>
                </div>
                {settlement.training
                  .filter((order) => order.building === kind)
                  .map((order) => (
                    <p key={order.id}>
                      {troopLabels[order.kind]} —{" "}
                      {order.status === "training"
                        ? durationText(
                            (order.requiredMinutes - order.elapsedMinutes) /
                              settlement.productionSpeed,
                          )
                        : "queued"}
                    </p>
                  ))}
                {settlement.troopOffers
                  .filter((offer) => offer.building === kind)
                  .map((offer) => (
                    <div
                      key={offer.kind}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          game.recruit(world.id, settlement.id, offer.kind)
                        }
                      >
                        Recruit {troopLabels[offer.kind]}
                      </Button>
                      <span>
                        {offerCost(offer)} —{" "}
                        {durationText(offer.trainingMinutes)} — upkeep{" "}
                        {offer.foodUpkeep}
                      </span>
                    </div>
                  ))}
              </section>
            );
          })}
        </div>
      </TooltipProvider>
      <h2>Villagers</h2>
      {villagerJobs.map(([job, label]) => (
        <div key={job}>
          <button
            type="button"
            onClick={() => game.moveVillager(world.id, settlement, job, -1)}
          >
            -
          </button>
          {label} villagers: {settlement.villagers[job]}
          <button
            type="button"
            onClick={() => game.moveVillager(world.id, settlement, job, 1)}
          >
            +
          </button>
        </div>
      ))}
    </>
  );
}
