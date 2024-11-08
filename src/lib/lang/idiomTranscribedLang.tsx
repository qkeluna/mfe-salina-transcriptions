import {
  ChatBubbleIcon,
  WebSearchIcon,
  ArrowDownHalfTriangle,
} from '@/assets/icons';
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
        <ChatBubbleIcon
          className={cn('aspect-square w-full stroke-icon-main')}
        />
      ),
    },
    {
      id: 2,
      label: 'search the web?',
      icon: <WebSearchIcon className={cn('w-full stroke-icon-main')} />,
    },
    {
      id: 3,
      label: 'Paste to note',
      icon: (
        <ArrowDownHalfTriangle
          className={cn('w-full stroke-icon-main -rotate-90')}
        />
      ),
      hasSubMenu: true,
    },
  ],
};
