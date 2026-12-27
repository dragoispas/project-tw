import { Link, useParams } from "react-router";
import { SettlementScene } from "@components/SettlementScene";
import { useGame } from "@/game.js";
import { paths } from "@/routes";

export function SettlementPage() {
  const game = useGame();
  const world = game.world;
  const { settlementId } = useParams();

  // TODO: Handle the case where the world is not loaded and throw a proper error page instead of a simple h1
  if (!world) {
    return <h1>No world loaded</h1>;
  }

  // TODO: Get the settlement data from the API not by searching the settlements array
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
    <div className="flex h-full min-h-0 flex-col">
      {/* TODO: Use alert from atoms/components instead */}
      {game.actionError && <p role="alert">{game.actionError}</p>}

      <div className="relative min-h-0 flex-1">
        <SettlementScene settlement={settlement} />
      </div>
    </div>
  );
}
