import { SignOutButton } from "@clerk/react";
import {
  IconBuildingCottage,
  IconLogout,
  IconMap,
  IconUser,
  IconWorld,
} from "@tabler/icons-react";

import { Box, Divider, IconButton, Sprite, Text } from "@atoms";
import { Sidebar } from "@components/Sidebar";
import { useGame } from "@/game";
import { paths } from "@/routes";

import { SidebarLink } from "./SidebarLink";

export function AppSidebar() {
  const { world } = useGame();

  return (
    <Sidebar label="Game">
      <Sprite
        src="asset:frames:corner-simple"
        alt=""
        layout="none"
        className="pointer-events-none absolute -top-1 -right-1 z-10 w-5 rotate-90"
      />

      <Sidebar.Header className="overflow-clip bg-pine texture texture-wood-fibre-alt texture-size-32 texture-opacity-30 texture-rotate-90 frame-simple frame-w-3 frame-bottom">
        <Text className="min-w-0 truncate whitespace-nowrap text-2xl font-bold opacity-(--sidebar-label-opacity) transition-opacity duration-200 ease-in-out motion-reduce:transition-none">
          Project TW
        </Text>
      </Sidebar.Header>

      <Box className="flex min-h-0 flex-1 flex-col overflow-clip bg-pine texture texture-wood-planks-straight texture-size-24 texture-opacity-20">
        <Sidebar.Content>
          <SidebarLink
            to={paths.world}
            title={world?.name ?? "World"}
            icon={<IconWorld />}
          />
          <Divider className="my-4" variant="elegant" />
          <SidebarLink to={paths.map} title="Map" icon={<IconMap />} />
          <SidebarLink
            to={paths.settlements}
            title="Settlements"
            icon={<IconBuildingCottage />}
            match="prefix"
          />
          <SidebarLink to={paths.account} title="Account" icon={<IconUser />} />
        </Sidebar.Content>
      </Box>

      <Sidebar.Footer className="overflow-clip bg-pine texture texture-wood-fibre-alt texture-size-32 texture-opacity-30 texture-rotate-90 frame-simple frame-w-3 frame-top">
        {/*
          The collapse control stays on the bottom edge of the rail. Log out sits beside
          it while the sidebar is wide. On collapse it moves up first, then across, so
          the two never trade places and Log out does not snap into the toggle's spot
          at the end of the width tween.

          Each axis is its own wrapper: Tailwind's delay utility applies to every
          property, and these two axes have to swap which one waits.
        */}
        <Box className="ml-1 w-10 pt-0 transition-[padding-top] duration-150 ease-in-out delay-150 motion-reduce:transition-none group-data-[state=collapsed]/sidebar:pt-11 group-data-[state=collapsed]/sidebar:delay-0">
          <Box className="relative size-10">
            <Sidebar.Toggle className="ml-0" />
            {/*
              The Y wrapper sits on the toggle's box and only carries the vertical travel.
              Pointer events pass through it so the toggle stays clickable; Log out turns them back on.
              Collapse lifts Log out immediately. Expand waits until it has slid back across.
            */}
            <Box className="pointer-events-none absolute top-0 left-0 size-10 translate-y-0 transition-transform duration-150 ease-in-out delay-150 motion-reduce:transition-none group-data-[state=collapsed]/sidebar:-translate-y-11 group-data-[state=collapsed]/sidebar:delay-0">
              {/* Expand slides Log out across immediately. Collapse waits until it has lifted. */}
              <Box className="pointer-events-none size-10 translate-x-10 transition-transform duration-150 ease-in-out delay-0 motion-reduce:transition-none group-data-[state=collapsed]/sidebar:translate-x-0 group-data-[state=collapsed]/sidebar:delay-150">
                <SignOutButton>
                  <IconButton
                    variant="text"
                    color="custom"
                    size="sm"
                    label="Log out"
                    icon={<IconLogout />}
                    className="pointer-events-auto text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring focus-visible:ring-offset-0"
                  />
                </SignOutButton>
              </Box>
            </Box>
          </Box>
        </Box>
      </Sidebar.Footer>

      <Sprite
        src="asset:frames:corner-simple"
        alt=""
        layout="none"
        className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 rotate-180"
      />
    </Sidebar>
  );
}
