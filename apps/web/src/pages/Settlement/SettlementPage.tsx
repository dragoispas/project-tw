import { useLinkClickHandler, useParams } from "react-router";

import { Box, Link, Stack, Text } from "@atoms";
import { SettlementScene } from "@components/SettlementScene";
import { useGame } from "@/game.js";
import { paths } from "@/routes";

export function SettlementPage() {
  const game = useGame();
  const world = game.world;
  const { settlementId } = useParams();
  const goToSettlements = useLinkClickHandler<HTMLAnchorElement>(
    paths.settlements,
  );

  // TODO: Handle the case where the world is not loaded and throw a proper error page instead of a simple h1
  if (!world) {
    return (
      <Text as="h1" variant="h1">
        No world loaded
      </Text>
    );
  }

  // TODO: Get the settlement data from the API not by searching the settlements array
  const settlement = game.settlements.find((item) => item.id === settlementId);
  if (!settlement) {
    return (
      <Stack gap="sm">
        <Text>Settlement not found</Text>
        <Link href={paths.settlements} onClick={goToSettlements}>
          Back to settlements
        </Link>
      </Stack>
    );
  }

  return (
    <Stack className="h-full min-h-0">
      <Box className="relative min-h-0 flex-1">
        <SettlementScene settlement={settlement} />
      </Box>
    </Stack>
  );
}
