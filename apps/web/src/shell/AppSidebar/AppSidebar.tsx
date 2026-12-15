import { SignOutButton } from '@clerk/react';
import {
  IconBuildingCottage,
  IconLogout,
  IconMap,
  IconUser,
  IconWorld,
} from '@tabler/icons-react';

import { IconButton, Stack } from '@atoms';
import { Sidebar } from '@components/Sidebar';
import { useGame } from '@/game';
import { paths } from '@/routes';

import { SidebarLink } from './SidebarLink';

export function AppSidebar() {
  const { world } = useGame();

  return (
    <Sidebar label='Game'>
      <Sidebar.Content>
        <SidebarLink
          to={paths.world}
          title={world?.name ?? 'World'}
          icon={<IconWorld />}
        />
        <SidebarLink to={paths.map} title='Map' icon={<IconMap />} />
        <SidebarLink
          to={paths.settlements}
          title='Settlements'
          icon={<IconBuildingCottage />}
          match='prefix'
        />
        <SidebarLink to={paths.account} title='Account' icon={<IconUser />} />
      </Sidebar.Content>
      <Sidebar.Footer>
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
    </Sidebar>
  );
}
