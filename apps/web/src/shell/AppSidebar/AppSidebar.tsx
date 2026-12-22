import { SignOutButton } from '@clerk/react';
import {
  IconBuildingCottage,
  IconLogout,
  IconMap,
  IconUser,
  IconWorld,
} from '@tabler/icons-react';

import { Box, Divider, IconButton, Sprite, Stack, Text } from '@atoms';
import { Sidebar } from '@components/Sidebar';
import { useGame } from '@/game';
import { paths } from '@/routes';

import { SidebarLink } from './SidebarLink';

export function AppSidebar() {
  const { world } = useGame();

  return (
    <Sidebar label='Game'>
      <Sprite
        src='asset:frames:corner-simple'
        alt=''
        layout='none'
        className='pointer-events-none absolute top-[-4px] right-[-4px] z-10 w-5 rotate-90'
      />

      {/* TODO: Add a texture instead of the color */}
      <Sidebar.Header className='bg-[#963233] frame-simple frame-w-3 frame-bottom'>
        <Text className='text-2xl font-bold'>Project TW</Text>
      </Sidebar.Header>

      <Box className="relative isolate flex min-h-0 flex-1 flex-col overflow-clip before:pointer-events-none before:absolute before:z-[-1] before:bg-wood-planks before:opacity-[0.2] before:texture-size-24 before:texture-rotate-90 before:content-[''] bg-[#6F4E37]/20">
        <Sidebar.Content>
          <SidebarLink
            to={paths.world}
            title={world?.name ?? 'World'}
            icon={<IconWorld />}
          />
          <Divider className='my-4' variant='elegant' />
          <SidebarLink to={paths.map} title='Map' icon={<IconMap />} />
          <SidebarLink
            to={paths.settlements}
            title='Settlements'
            icon={<IconBuildingCottage />}
            match='prefix'
          />
          <SidebarLink to={paths.account} title='Account' icon={<IconUser />} />
        </Sidebar.Content>
      </Box>

      {/* TODO: Add a texture instead of the color */}
      <Sidebar.Footer className='bg-[#963233] frame-simple frame-w-3 frame-top'>
        <Stack
          direction='row'
          align='center'
          gap='xs'
          className='pl-1 group-data-[state=collapsed]/sidebar:flex-col'
        >
          <Sidebar.Toggle className='ml-0' />
          <SignOutButton>
            <IconButton
              variant='text'
              color='custom'
              size='sm'
              label='Log out'
              icon={<IconLogout />}
              className='text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring focus-visible:ring-offset-0'
            />
          </SignOutButton>
        </Stack>
      </Sidebar.Footer>

      <Sprite
        src='asset:frames:corner-simple'
        alt=''
        layout='none'
        className='pointer-events-none absolute bottom-[-4px] right-[-4px] z-10 w-5 rotate-180'
      />
    </Sidebar>
  );
}
