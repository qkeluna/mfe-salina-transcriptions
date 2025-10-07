/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
import SalinaLogoWIthName from '@/assets/icons/SalinaLogoWIthName';
import SidebarToggle from '@/assets/icons/SidebarToggle';
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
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
import { motion } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';
import useIdleTimeout from '@/hooks/useIdleTimeout';
import { mainLang } from '@/lib/lang/mainLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useRef, useState, useEffect } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { CONFIG } from '@/config/config';
import { useLocation } from 'react-router-dom';

const MainpageLayout = ({ className, children }: ILayout) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const isInEmbedAgentRoute = pathname.includes('/agent/embed');
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isSidebarAnimationComplete, setIsSidebarAnimationComplete] =
    useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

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

  // const { isExplainPopoverOpen } = useNotesStore();
  // const { showPip } = videoPlayerStore(['showPip']);
  // const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { theme } = useTheme();

  const minutes = 30;
  const milliseconds = minutes * 60 * 1000;

  // Handle header visibility when sidebar state changes
  useEffect(() => {
    if (isSidebarOpen) {
      setIsHeaderVisible(true);
    }
  }, [isSidebarOpen]);

  // Handle initial load to prevent animation on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoad(false);
    }, 100); // Small delay to ensure store is hydrated

    return () => clearTimeout(timer);
  }, []);

  // Reset animation complete state only when opening sidebar
  useEffect(() => {
    if (isSidebarOpen) {
      setIsSidebarAnimationComplete(false);
    } else {
      // When closing, immediately set to complete so width changes instantly
      setIsSidebarAnimationComplete(true);
    }
  }, [isSidebarOpen]);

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
    window.postMessage({ event: 'logout', reason: 'idle_timeout' }, '*'); // trigger extension logout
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
            'flex w-full flex-col !overflow-hidden bg-nav-main',
            className,
          )}
        >
          {/* Navigation section */}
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
            <motion.div
              className={cn(
                'hidden h-full cursor-pointer select-none flex-col bg-nav-main pb-6 min-[850px]:flex',
                theme !== 'light' && 'border-stroke-card/50',
              )}
              animate={{
                width: isSidebarOpen ? 200 : 48,
              }}
              transition={{
                duration: isInitialLoad ? 0 : 0.3,
                ease: [0.4, 0, 0.2, 1],
              }}
              onAnimationComplete={() => {
                setIsSidebarAnimationComplete(true);
              }}
            >
              {/* <a href={MAIN_ROUTES.HOME}>
                <img
                  id="unified-salina-logo"
                  src={Logo}
                  alt="unified-salina-logo"
                  className="mt-3 mb-1 size-8"
                />
              </a> */}

              <div
                className={cn(
                  'mb-1 mt-3 flex items-center justify-start gap-3 pl-[.9rem]',
                  isSidebarOpen && 'w-[200px]',
                )}
              >
                <Button
                  variant="ghost"
                  className="z-10 w-fit p-0 hover:bg-transparent"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  icon={
                    <SidebarToggle className="size-[1.2rem] text-text-paragraph" />
                  }
                />

                <motion.div
                  className={cn(
                    'flex flex-shrink-0 items-center gap-2',
                    !isHeaderVisible && 'hidden',
                  )}
                  initial={{ opacity: 0, x: -20 }}
                  animate={
                    isSidebarOpen
                      ? { opacity: 1, x: 0 }
                      : { opacity: 0, x: -20 }
                  }
                  transition={{
                    delay: 0,
                    duration: isSidebarOpen ? 0.3 : 0.2,
                    ease: isSidebarOpen ? 'easeOut' : 'easeInOut',
                  }}
                  onAnimationComplete={() => {
                    if (!isSidebarOpen) {
                      setIsHeaderVisible(false);
                    }
                  }}
                >
                  <a
                    href={MAIN_ROUTES.HOME}
                    className="flex-shrink-0"
                    aria-label="Salina Logo"
                  >
                    <SalinaLogoWIthName className="h-[1.5rem] flex-shrink-0" />
                  </a>
                  <p className="text-xxs text-text-paragraph opacity-50">
                    {CONFIG.APP_VERSION.replace('-alpha', '')}
                  </p>
                </motion.div>
              </div>

              <Sidebar isSidebarOpen={isSidebarOpen} />
            </motion.div>

            <div className="flex w-full flex-col">
              {/* Contents */}
              <motion.div
                layout
                className={cn(
                  'h-[calc(100svh)] overflow-hidden rounded-none bg-nav-main pr-[.3rem] pt-[.2rem]',
                  isSidebarOpen &&
                    isSidebarAnimationComplete &&
                    'w-[calc(100vw-200px)]',
                )}
              >
                {children}
                <Toaster />
              </motion.div>
            </div>
          </div>
          <AlertDialog open={isInactiveModalOpen}>
            <AlertDialogContent className="border-none shadow-inputFocused">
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
                  className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card"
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
