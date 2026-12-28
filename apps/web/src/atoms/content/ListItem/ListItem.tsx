import { Stack } from '@atoms/structure/Stack';
import { ListItemDescription, ListItemIcon, ListItemTitle } from './parts';
import type { ListItemProps } from './types';

const ListItemRoot = ({ className, ...rest }: ListItemProps) => {
  return (
    <Stack
      as='article'
      direction='row'
      gap='md'
      className={className}
      {...rest}
    />
  );
};

ListItemRoot.displayName = 'ListItem';

export const ListItem = Object.assign(ListItemRoot, {
  Icon: ListItemIcon,
  Title: ListItemTitle,
  Description: ListItemDescription,
});
