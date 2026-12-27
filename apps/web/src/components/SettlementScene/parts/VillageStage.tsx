import { Box, Image, Stack, Text } from "@atoms";
import type { TroopKind, VillagerJob } from "@game/contracts";
import {
  IconBlocks,
  IconBow,
  IconBowl,
  IconChessKing,
  IconChessKnight,
  IconHammer,
  IconHorse,
  IconMeat,
  IconMeteor,
  IconShield,
  IconSword,
  IconWood,
  type Icon,
} from "@tabler/icons-react";

import settlementImage from "@/assets/settlement/settlement_alt.jpeg";
import { useGame } from "@/game";
import { troopLabels } from "@/pieces";

import { villageImageClasses } from "../styles";
import type { VillageStageProps } from "../types";

import { FoodResourceDetails } from "./FoodResourceDetails";
import { ResourceAmount } from "./ResourceAmount";
import { SectionIcons } from "./SectionIcons";
import { TroopAmount } from "./TroopAmount";

const villageResources: {
  resource: VillagerJob;
  label: string;
  icon: Icon;
}[] = [
  { resource: "food", label: "Food", icon: IconMeat },
  { resource: "wood", label: "Wood", icon: IconWood },
  { resource: "stone", label: "Stone", icon: IconBlocks },
  { resource: "iron", label: "Iron", icon: IconBowl },
];

const villageTroops: {
  kind: TroopKind;
  icon: Icon;
}[] = [
  { kind: "spearman", icon: IconShield },
  { kind: "swordsman", icon: IconSword },
  { kind: "archer", icon: IconBow },
  { kind: "lightCavalry", icon: IconHorse },
  { kind: "heavyCavalry", icon: IconChessKnight },
  { kind: "ram", icon: IconHammer },
  { kind: "catapult", icon: IconMeteor },
];

export function VillageStage({
  settlement,
  section,
  onSectionChange,
}: VillageStageProps) {
  const game = useGame();
  const stationedUnits = [
    ...game.units.filter(
      (unit) => unit.stationedSettlementId === settlement.id,
    ),
    ...game.hosted.filter(
      (unit) => unit.stationedSettlementId === settlement.id,
    ),
  ];

  return (
    <Box className="relative min-h-0 min-w-0 flex-1 overflow-clip">
      <Image
        src={settlementImage}
        alt={`${settlement.name} village`}
        layout="cover"
        loading="eager"
        className={villageImageClasses}
      />

      <Box className="absolute top-0 left-0 right-0 z-10 flex justify-center">
        <Box className="flex flex-col">
          <Box className="overflow-clip flex justify-center items-center gap-1 bg-pine frame-simple frame-w-4 frame-left frame-bottom frame-right texture texture-wood-fibre-alt texture-size-32 texture-opacity-30 texture-rotate-90">
            <Box className="flex items-center justify-center gap-2 w-125 px-6 py-2">
              <IconChessKing size={32} className="text-pine-foreground" />
              <Text variant="h2" className="text-center text-pine-foreground">
                {settlement.name}
              </Text>
            </Box>
          </Box>

          <Stack
            direction="row"
            gap="md"
            align="center"
            justify="center"
            className="overflow-clip bg-pine text-pine-foreground m-auto px-2 frame-simple frame-w-4 frame-left frame-bottom frame-right texture texture-wood-fibre-alt texture-size-32 texture-opacity-30 texture-rotate-90"
          >
            {villageResources.map(({ resource, label, icon }) => (
              <ResourceAmount
                key={resource}
                label={label}
                icon={icon}
                amount={settlement[resource]}
                capacity={
                  resource === "food"
                    ? settlement.granaryCapacity
                    : settlement.warehouseCapacity
                }
                villagers={settlement.villagers[resource]}
                perHour={
                  resource === "food"
                    ? settlement.foodPerHour
                    : settlement.productionPerHour[resource]
                }
                details={
                  resource === "food" ? (
                    <FoodResourceDetails settlement={settlement} />
                  ) : undefined
                }
              />
            ))}
          </Stack>
        </Box>
      </Box>

      <Box className="absolute bottom-0 left-0 right-0 z-10 flex justify-center">
        <Stack
          direction="row"
          gap="md"
          align="center"
          justify="center"
          className="overflow-clip bg-pine text-pine-foreground m-auto px-2 frame-simple frame-w-4 frame-left frame-top frame-right texture texture-wood-fibre-alt texture-size-32 texture-opacity-30 texture-rotate-90"
        >
          {villageTroops.map(({ kind, icon }) => {
            const garrison = settlement.garrison[kind];
            const units = stationedUnits.flatMap((unit) => {
              const count = unit.troops[kind];
              if (count <= 0) return [];
              return [
                {
                  id: unit.id,
                  name: unit.name,
                  count,
                  hosted: game.hosted.some((visitor) => visitor.id === unit.id),
                },
              ];
            });
            const amount =
              garrison + units.reduce((sum, unit) => sum + unit.count, 0);

            return (
              <TroopAmount
                key={kind}
                label={troopLabels[kind]}
                icon={icon}
                amount={amount}
                garrison={garrison}
                units={units}
              />
            );
          })}
        </Stack>
      </Box>

      <SectionIcons section={section} onSectionChange={onSectionChange} />
    </Box>
  );
}
