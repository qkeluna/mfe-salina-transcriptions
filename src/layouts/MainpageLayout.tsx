/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
import Icon from '@/assets/icons/Icon';
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
import PictureInPicture from '@/components/customs/PIP/PictureInPicture';
import Sidebar from '@/components/customs/Sidebar/Sidebar';
import Timer from '@/components/customs/Timer/Timer';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { useTheme } from '@/components/ui/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { CONFIG } from '@/config/config';
import useIdleTimeout from '@/hooks/useIdleTimeout';
import { mainLang } from '@/lib/lang/mainLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useRef } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { useLocation } from 'react-router-dom';

const MainpageLayout = ({ className, children }: ILayout) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const isTranscription =
    pathname.includes('/transcription') ||
    (pathname.includes('/transcriptions') &&
      pathname !== '/transcriptions/shared');
  const isInEmbedAgentRoute = pathname.includes('/agent/embed');
  const isInChatPage = pathname === '/chat';
  const isLearn = pathname.includes('/learn');
  const isInVideoChat = pathname.includes('/transcriptions/chat');

  const { removeUser, removeSalinaToken } = useAuthStore();
  const {
    isInactiveModalOpen,
    setIsInactiveModalOpen,
    isSidebarOpen,
    setIsSidebarOpen,
  } = useMainStore([
    'isInactiveModalOpen',
    'setIsInactiveModalOpen',
    'isSidebarOpen',
    'setIsSidebarOpen',
  ]);
  const { showPip } = videoPlayerStore(['showPip']);
  const { theme } = useTheme();

  const minutes = 30;
  const milliseconds = minutes * 60 * 1000;

  const handleOnLogout = () => {
    removeUser();
    removeSalinaToken();
    window.location.reload();
    window.location.href = AUTH_ROUTES.LOGIN;
    setIsInactiveModalOpen(false);
  };

  useIdleTimeout(milliseconds, () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    setIsInactiveModalOpen(true);
    window.postMessage({ event: 'logout', reason: 'idle_timeout' }, '*');
  });

  return (
    <>
      {isInEmbedAgentRoute && (
        <div className="h-screen">
          {children}
          <Toaster />
        </div>
      )}

      {!isInEmbedAgentRoute && (
        <div
          ref={parentRef}
          className={cn(
            'w-full bg-background-home !overflow-hidden flex flex-col',
            className,
          )}
        >
          {/* Navigation section */}
          {(isLearn || isInVideoChat || isInChatPage || isTranscription) &&
            showPip && <PictureInPicture parentRef={parentRef} />}

          <div>
            <NotificationBanner />
          </div>

          {/* {isSidebarOpen && (
            <div
              className="w-screen h-full fixed inset-0 bg-gray-900 opacity-25 z-[55]"
              onClick={() => setSidebarOpen(!isSidebarOpen)}
            />
          )} */}

          <div className={cn('flex items-start justify-start h-screen')}>
            <div
              className={cn(
                'hidden cursor-pointer bg-nav-main h-full pb-6 min-[850px]:flex flex-col items-center select-none',
                theme !== 'light' && 'border-stroke-card/50',
              )}
            >
              <div
                className={cn(
                  'flex items-center gap-3 mt-3 mb-1 ',
                  isSidebarOpen && 'min-w-[200px] pl-[.9rem]',
                )}
              >
                <Button
                  variant="ghost"
                  className="hover:bg-transparent p-0 w-fit"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  icon={
                    <Icon.SidebarToggle className="text-text-paragraph size-[1.2rem]" />
                  }
                />

                {isSidebarOpen && (
                  <div className="flex-shrink-0 flex items-center gap-2 pr-1">
                    <a href={MAIN_ROUTES.HOME} className="flex-shrink-0">
                      <Icon.SalinaLogoWIthName className="h-[1.5rem] flex-shrink-0 " />
                    </a>
                    <p className="text-xxs text-icon-main/40">
                      {CONFIG.APP_VERSION.replace('-alpha', '')}
                    </p>
                  </div>
                )}
              </div>

              <Sidebar isSidebarOpen={isSidebarOpen} />
            </div>

            <div className="flex flex-col w-full">
              {/* Contents */}
              <div
                className={cn(
                  'bg-nav-main rounded-none overflow-hidden h-[calc(100svh)] pt-[.2rem] pr-[.3rem]',

                  isSidebarOpen && 'w-[calc(100vw-200px)]',
                )}
              >
                {children}
                <Toaster />
              </div>
            </div>
          </div>
          <AlertDialog open={isInactiveModalOpen}>
            <AlertDialogContent className="inactive-modal">
              <AlertDialogHeader>
                <AlertDialogDescription
                  className={cn(
                    'flex items-start gap-4',
                    theme !== 'light' && 'text-text-paragraph',
                  )}
                >
                  <AiFillInfoCircle className=" text-[#faad14]" />
                  {mainLang.idleMessage}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <Button
                  id="logout-button-main"
                  className="text-text-paragraph"
                  variant="outline"
                  onClick={handleOnLogout}
                >
                  {mainLang.logoutButton}
                </Button>
                <Button
                  id="submit-button-main"
                  onClick={() => setIsInactiveModalOpen(false)}
                >
                  <Timer onSubmit={handleOnLogout} />
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </>
  );
};

export default MainpageLayout;
