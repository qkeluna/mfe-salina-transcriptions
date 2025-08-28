/* eslint-disable react/jsx-no-useless-fragment */
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { cloneElement, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const HeaderLink = () => {
  //* *  ******************* HOOKS ******************* */

  const { state, search, pathname } = useLocation();
  const { activeNavLink, setActiveNavLink } = useOnboardingStore();
  const { status } = useVideoStore(['status']);
  //   const { setModalConfig } = useMainStore(['setModalConfig']);

  //* *  ******************* HOOKS ******************* */

  //* *  ******************* STATES ******************* */

  const transcriptionNavLinkRef = useRef<HTMLAnchorElement>(null);

  //* *  ******************* STATES ******************* */

  useEffect(() => {
    if (activeNavLink === 'transcription') {
      (
        document.querySelector(
          '#transcription-navlink-transcription',
        ) as HTMLElement
      )?.click();
      setActiveNavLink(null); // Reset after clicking
    } else if (activeNavLink === 'chapter') {
      (
        document.querySelector('#transcription-navlink-chapter') as HTMLElement
      )?.click();
      setActiveNavLink(null);
    } else if (activeNavLink === 'makewithsalina') {
      (
        document.querySelector(
          '#transcription-navlink-makewithsalina',
        ) as HTMLElement
      )?.click();
      setActiveNavLink(null);
    }
  }, [activeNavLink]);

  return (
    <div className="flex">
      <div className="flex items-center gap-4">
        {transcriptionLang.newVideoLinks.map((link) => {
          //
          // put className to icons
          const icon = cloneElement(link?.icon || <></>, {
            className: cn(link?.icon?.props?.className),
          });

          // Check if this is the makewithsalina or chapter link and status is not complete
          const isDisabled =
            (link.path === 'makewithsalina' || link.path === 'chapter') &&
            status !== 'complete';

          return (
            <p
              key={link.label}
              className="relative whitespace-nowrap text-[.9rem] text-text-transcript-header"
            >
              <NavLink
                id={`transcription-navlink-${link.path}`}
                ref={transcriptionNavLinkRef}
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
                      ? `transcription-navlink-${link.path} z-[50] font-semibold text-accent-main after:absolute after:-bottom-[6px] after:left-[0] after:h-[.1rem] after:w-full after:rounded-full after:bg-accent-main after:content-[""]`
                      : '';

                  const disabledStyles = isDisabled
                    ? 'pointer-events-none opacity-50'
                    : '';

                  return `${active} ${disabledStyles} block hover:text-accent-main`; // style for active
                }}
                state={{ ...state }}
                to={`${link.path}${search}`}
                onClick={(e) => {
                  if (isDisabled) {
                    e.preventDefault();
                  }
                }}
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
