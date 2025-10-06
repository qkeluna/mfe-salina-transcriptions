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
import { transcribeStore } from '@/zustand/stores/transcribeStore';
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
  const { activeSidePannel } = transcribeStore(['activeSidePannel']);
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
            'bg-background-home flex w-full flex-col !overflow-hidden',
            className,
          )}
        >
          {/* Navigation section */}
          {(isLearn || isInVideoChat || isInChatPage || isTranscription) &&
            showPip &&
            activeSidePannel.includes('chat') && (
              <PictureInPicture parentRef={parentRef} />
            )}

          <div>
            <NotificationBanner />
          </div>

          {/* {isSidebarOpen && (
            <div
              className="w-screen h-full fixed inset-0 bg-gray-900 opacity-25 z-[55]"
              onClick={() => setSidebarOpen(!isSidebarOpen)}
            />
          )} */}

          <div className={cn('flex h-screen items-start justify-start')}>
            <div
              className={cn(
                'hidden h-full cursor-pointer select-none flex-col items-center bg-nav-main pb-6 min-[850px]:flex',
                theme !== 'light' && 'border-stroke-card/50',
              )}
            >
              <div
                className={cn(
                  'mb-1 mt-3 flex items-center gap-3',
                  isSidebarOpen && 'min-w-[200px] pl-[.9rem]',
                )}
              >
                <Button
                  variant="ghost"
                  className="w-fit p-0 hover:bg-transparent"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  icon={
                    <Icon.SidebarToggle className="size-[1.2rem] text-text-paragraph" />
                  }
                />

                {isSidebarOpen && (
                  <div className="flex flex-shrink-0 items-center gap-2 pr-1">
                    <a href={MAIN_ROUTES.HOME} className="flex-shrink-0">
                      <Icon.SalinaLogoWIthName className="h-[1.5rem] flex-shrink-0" />
                    </a>
                    <p className="text-xxs text-icon-main/40">
                      {CONFIG.APP_VERSION.replace('-alpha', '')}
                    </p>
                  </div>
                )}
              </div>

              <Sidebar isSidebarOpen={isSidebarOpen} />
            </div>

            <div className="flex w-full flex-col">
              {/* Contents */}
              <div
                className={cn(
                  'h-[calc(100svh)] overflow-hidden rounded-none bg-nav-main pr-[.3rem] pt-[.2rem]',
                  isSidebarOpen && 'w-[calc(100vw-200px)]',
                )}
              >
                {children}
                <Toaster />
              </div>
            </div>
          </div>
          <AlertDialog open={isInactiveModalOpen}>
            <AlertDialogContent className="inactive-modal border-none shadow-inputFocused">
              <AlertDialogHeader>
                <AlertDialogDescription
                  className={cn(
                    'flex items-start gap-4',
                    theme !== 'light' && 'text-text-paragraph',
                  )}
                >
                  <AiFillInfoCircle className="text-[#faad14]" />
                  {mainLang.idleMessage}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <Button
                  id="logout-button-main"
                  className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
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
