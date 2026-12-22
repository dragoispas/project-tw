import { useState } from "react";
import { Link, useParams } from "react-router";
import { IconBuildingCottage, IconList } from "@tabler/icons-react";
import { cn } from "cn";
import { IconButton } from "@atoms";
import { SettlementScene } from "@components/SettlementScene";
import { useGame } from "@/game.js";
import { paths } from "@/routes";
import { SettlementLegacy } from "./SettlementLegacy";

type SettlementView = "village" | "legacy";

export function SettlementPage() {
  const game = useGame();
  const world = game.world;
  const { settlementId } = useParams();
  const [view, setView] = useState<SettlementView>("village");

  if (!world) return <h1>Settlement</h1>;

  const settlement = game.settlements.find((item) => item.id === settlementId);
  if (!settlement) {
    return (
      <>
        <p>Settlement not found</p>
        <Link to={paths.settlements}>Back to settlements</Link>
      </>
    );
  }

  return (
    <div className={cn(view === "village" && "flex h-full min-h-0 flex-col")}>
      {/* TODO: Use alert from atoms/components instead */}
      {game.actionError && <p role="alert">{game.actionError}</p>}

      <div className={cn("relative", view === "village" && "min-h-0 flex-1")}>
        <div className="absolute top-2 left-2 z-50 flex gap-1">
          <IconButton
            label="Village"
            icon={<IconBuildingCottage />}
            variant="filled"
            color={view === "village" ? "primary" : "tertiary"}
            aria-pressed={view === "village"}
            onClick={() => setView("village")}
          />
          <IconButton
            label="Legacy view"
            icon={<IconList />}
            variant="filled"
            color={view === "legacy" ? "primary" : "tertiary"}
            aria-pressed={view === "legacy"}
            onClick={() => setView("legacy")}
          />
        </div>

        {view === "village" ? (
          <SettlementScene settlement={settlement} />
        ) : (
          <SettlementLegacy settlement={settlement} />
        )}
      </div>
    </div>
  );
}
