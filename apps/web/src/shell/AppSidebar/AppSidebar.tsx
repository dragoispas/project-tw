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
import {
  sidebarFooterActionsClasses,
  sidebarFooterActionsSlotClasses,
  sidebarFooterLogoutButtonClasses,
  sidebarFooterLogoutXClasses,
  sidebarFooterLogoutYClasses,
  sidebarHeaderTitleClasses,
} from "./styles";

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
        <Text className={sidebarHeaderTitleClasses}>Project TW</Text>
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
        <Box className={sidebarFooterActionsClasses}>
          <Box className={sidebarFooterActionsSlotClasses}>
            <Sidebar.Toggle className="ml-0" />
            <Box className={sidebarFooterLogoutYClasses}>
              <Box className={sidebarFooterLogoutXClasses}>
                <SignOutButton>
                  <IconButton
                    variant="text"
                    color="custom"
                    size="sm"
                    label="Log out"
                    icon={<IconLogout />}
                    className={sidebarFooterLogoutButtonClasses}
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
