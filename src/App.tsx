/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-param-reassign */
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import axios from 'axios';
import { useCallback, useEffect } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import Provider from './Provider';
import { Modal } from './components/customs/Wrappers';
import { Button } from './components/ui';
import { useTheme } from './components/ui/theme-provider';
import { useReactVirtualizeHelpers } from './hooks/useReactVirtualizeHelpers';
import { copyText } from './lib/helpers/copyText';
import { chatLang } from './lib/lang/chatLang';
import { IIPInfoResponse } from './lib/typings/IGeolocation';
import { cn } from './lib/utils';
import { PrivateRoutes, PublicRoutes } from './routes';
import { useAgentListStore } from './zustand/stores/agentStore';
import { useAuthStore } from './zustand/stores/authStore';
import { useLogStore } from './zustand/stores/logStore';
import { useMainStore } from './zustand/stores/mainStore';
import { shareStore } from './zustand/stores/shareStore';

const App = () => {
  const { modalConfig, closeModal, share, setShare } = useMainStore([
    'modalConfig',
    'closeModal',
    'share',
    'setShare',
  ]);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { agentId } = useAgentListStore(['agentId']);
  const { previousButton, setPreviousButton } = shareStore();
  const { user, salinaToken } = useAuthStore();
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const fileID = urlParams.get('fileID');

  const { theme } = useTheme();

  const renderRoutes = () => {
    if (!user?.token) {
      return <PublicRoutes />;
    }

    if (window.opener && !fileID) {
      window.opener.postMessage(
        JSON.stringify({
          ...user,
          ...salinaToken,
        }),
        '*',
      );
      window.close();
    }
    return <PrivateRoutes />;
  };
  const { logsParameter, setLogsParameter } = useLogStore();

  const fetchData = useCallback(async () => {
    try {
      await axios
        .get<IIPInfoResponse>('https://ipapi.co/json/')
        .then((response) => {
          setLogsParameter(response.data);
        });
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  }, []);

  useEffect(() => {
    if (!logsParameter) {
      fetchData();
    }
  }, [logsParameter]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      resetReactVirtualized();
    });

    observer.observe(document.documentElement);

    return () => observer.disconnect();
  }, []);

  if (!user.token && !user._id) {
    window.location.href = '/login';
    return null;
  }

  return (
    <Provider>
      <BrowserRouter>
        <Routes>
          <Route path="*" element={renderRoutes()} />
        </Routes>

        {modalConfig.modalOpen && (
          <Modal
            open={modalConfig.modalOpen}
            className={modalConfig.modalClass || 'w-[46rem] px-6 pb-8 pt-4'}
            onClose={() => closeModal(modalConfig)}
            children={modalConfig.modalChildren}
            closeButtonClassName={modalConfig.modalButtonClassName}
          />
        )}

        <AlertDialog open={share.shareModalOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogDescription
                className={cn(
                  'flex items-start gap-4',
                  theme !== 'light' && 'text-text-paragraph',
                )}
              >
                <AiFillInfoCircle className="-mt-3.5 flex text-[50px] text-[#faad14]" />
                {chatLang.share}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button
                id="cancel-button-alert"
                variant="outline"
                onClick={() => setShare({ ...share, shareModalOpen: false })}
              >
                Cancel
              </Button>
              <Button
                id="share-button-alert"
                onClick={() => {
                  const param =
                    window.location.pathname.includes('/agents') ||
                    window.location.pathname.includes('/shared');
                  const basePath = param
                    ? 'messages/shared'
                    : 'chats/chat/shared';
                  const agentIdParam = param ? `&agentId=${agentId}` : '';
                  copyText(
                    `${window.location.origin}/${basePath}?shareid=${share.shareLink}${agentIdParam}`,
                    previousButton === 'shareConversation'
                      ? 'Conversation link copied!'
                      : 'Message copied!',
                  );
                  setShare({ ...share, shareModalOpen: false });
                  setPreviousButton('');
                }}
              >
                Got it!
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
