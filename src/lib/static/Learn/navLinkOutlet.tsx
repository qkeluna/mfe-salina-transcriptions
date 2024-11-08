import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { learnLang } from '../../lang/learnLang';

export const NAV_LINKS_OUTLET = [
  {
    path: `/video/${MAIN_ROUTES.LEARN}/${MAIN_ROUTES.SUMMARY}`,
    label: learnLang.link.summary,
  },
  {
    path: `/video/${MAIN_ROUTES.LEARN}/${MAIN_ROUTES.CHAPTER}`,
    label: learnLang.link.chapters,
  },
];
