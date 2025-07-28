/* eslint-disable react/jsx-no-useless-fragment */
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { cloneElement } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const HeaderLink = () => {
  //* *  ******************* HOOKS ******************* */

  const { state, search, pathname } = useLocation();
  //   const { activeNavLink } = useOnboardingStore();
  //   const { setModalConfig } = useMainStore(['setModalConfig']);

  //* *  ******************* HOOKS ******************* */

  return (
    <div className="flex">
      <div className="flex items-center gap-4">
        {transcriptionLang.newVideoLinks.map((link) => {
          //
          // put className to icons
          const icon = cloneElement(link?.icon || <></>, {
            className: cn(link?.icon?.props?.className),
          });

          return (
            <p
              key={link.label}
              className="text-text-transcript-header relative whitespace-nowrap text-[.9rem]"
            >
              <NavLink
                className={({ isActive }) => {
                  // Check if current pathname starts with the link path to handle parent-child relationships
                  // Only keep transcription link active for closecaption and sentence routes
                  const isParentActive =
                    link.path === 'transcription' &&
                    (pathname.includes(
                      `${MAIN_ROUTES.VIDEO_UPLOAD}/${MAIN_ROUTES.VIDEO_CLOSEDCAPTION}`,
                    ) ||
                      pathname.includes(
                        `${MAIN_ROUTES.VIDEO_UPLOAD}/${MAIN_ROUTES.SENTENCE}`,
                      ));

                  const active =
                    isActive || isParentActive
                      ? `transcription-navlink-${link.path}  after:content-[""] after:w-full after:h-[.1rem] after:bg-accent-main after:absolute after:-bottom-[6px] after:left-[0] z-[50] after:rounded-full font-semibold text-accent-main`
                      : '';

                  return `${active} block hover:text-accent-main`; // style for active
                }}
                state={{ ...state }}
                to={`${link.path}${search}`}
              >
                <span className="flex gap-1">
                  {icon}
                  {link.label}
                </span>
              </NavLink>
            </p>
          );
        })}
      </div>
    </div>
  );
};

export default HeaderLink;
