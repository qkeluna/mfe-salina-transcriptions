import Icon from '@/assets/icons/Icon';
import { cn } from '../utils';

export const idiomsLang = {
  menu: [
    { label: 'off' },
    { label: 'entities', disable: true },
    { label: 'figurative language' },
  ],

  idiomsMenus: [
    {
      id: 1,
      label: 'Ask AI',
      icon: (
        <Icon.ChatBubbleIcon
          className={cn('aspect-square w-full stroke-icon-main')}
        />
      ),
    },
    {
      id: 2,
      label: 'search the web?',
      icon: <Icon.WebSearchIcon className={cn('w-full stroke-icon-main')} />,
    },
    {
      id: 3,
      label: 'Paste to note',
      icon: (
        <Icon.ArrowDownHalfTriangle
          className={cn('w-full -rotate-90 stroke-icon-main')}
        />
      ),
      hasSubMenu: true,
    },
  ],
};
