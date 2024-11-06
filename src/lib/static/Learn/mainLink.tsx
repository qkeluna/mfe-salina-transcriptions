import { OpenBook, Message, Wand } from '@/assets/icons';
import { learnLang } from '@/lib/lang/learnLang';
import { MAIN_ROUTES } from '@/routings/mainRoutes';

export const MAIN_NAV_LINKS = [
  {
    path: `${MAIN_ROUTES.CHAT}`,
    label: learnLang.link.chat,
    icon: <Message className="w-4 text-[#3738A8]" />,
  },
  {
    path: `${MAIN_ROUTES.LEARN}`,
    label: learnLang.link.learn,
    icon: <OpenBook className="w-4 text-[#3738A8]" />,
  },
  {
    path: '/create',
    label: learnLang.link.create,
    icon: <Wand className="w-4 text-[#3738A8]" />,
  },
];
