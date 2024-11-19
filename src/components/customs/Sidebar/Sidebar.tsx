/* eslint-disable jsx-a11y/no-static-element-interactions */
import { CONFIG } from '@/config/config';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import Icon from '@/assets/icons/Icon';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useLocation } from 'react-router-dom';

type Props = {
  isSidebarOpen: boolean;
};

/* eslint-disable jsx-a11y/click-events-have-key-events */
const Sidebar = ({ isSidebarOpen }: Props) => {
  const location = useLocation();
  const { pathname } = location;
  const { resetMainStore, setShowPdfViewer, setActivePdfID } = useMainStore([
    'resetMainStore',
    'setShowPdfViewer',
    'setActivePdfID',
  ]);
  const { reset } = useAppEvents(['reset']);
  const { resetChatWithVideo } = useChatWithVideo();
  const { setIsVideoAttaching } = useChatStore(['setIsVideoAttaching']);
  const { reset: resetChatroom } = useChatroomStore();
  const { resetValues: resetFiles } = useFileStore();

  const sidebarItems = [
    {
      key: 'chats',
      label: 'Chats',
      onClick: () => {
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        // navigate(MAIN_ROUTES.CHAT_HOMEPAGE); // TODO: connect to CHAT_HOMEPAGE after mfe integration
        setShowPdfViewer(false);
        setActivePdfID(undefined);
      },
      icon: <Icon.ChatBubbleIcon className="text-icon-main stroke-icon-main" />,
      route: MAIN_ROUTES.HOME, // TODO: connect to CHAT_HOMEPAGE after mfe integration
    },
    {
      key: 'files',
      label: 'Files',
      onClick: () => {
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        // navigate(MAIN_ROUTES.FILES); // TODO: connect to FILES after mfe integration
        setShowPdfViewer(false);
        setActivePdfID(undefined);
      },
      icon: <Icon.Folder className="text-icon-main stroke-icon-main" />,
      disabled: false,
      route: MAIN_ROUTES.HOME, // TODO: connect to CHAT_HOMEPAGE after mfe integration
    },
    {
      key: 'agents',
      label: 'Agents',
      onClick: () => {
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        setShowPdfViewer(false);
        setActivePdfID(undefined);
        // navigate(MAIN_ROUTES.AGENTS.MY_AGENTS); // TODO: connect to AGENTS.MY_AGENTS after mfe integration
      },
      icon: <Icon.Astronaut className="text-icon-main" />,
      route: MAIN_ROUTES.HOME, // TODO: connect to AGENTS.MY_AGENTS after mfe integration
    },
    {
      key: 'notes',
      label: 'Notes',
      onClick: () => {
        resetMainStore();
        resetChatroom();
        resetFiles();
        reset();
        resetChatWithVideo();
        setIsVideoAttaching(false);
        setShowPdfViewer(false);
        setActivePdfID(undefined);
        // navigate(MAIN_ROUTES.NOTES); // TODO: connect to NOTES after mfe integration
      },
      route: MAIN_ROUTES.HOME, // TODO: connect to NOTES after mfe integration
      icon: <Icon.Note className="w-5 h-5 text-icon-main" />,
    },
  ];

  return (
    <div
      className={`${isSidebarOpen ? 'w-full items-start px-4' : 'items-center'} flex flex-col justify-between gap-4 mt-3 h-full cursor-default`}
    >
      <div className="flex flex-col items-center w-full">
        {sidebarItems.map((item) => (
          <div
            id={`${item.key}-button-sidebar`}
            className={cn(
              'flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-hover-icon duration-500 p-2 rounded-md w-[54px] my-1',
              item.disabled && 'pointer-events-none opacity-50',
              pathname.includes(item.route) && 'bg-hover-icon',
              isSidebarOpen && 'w-full flex-row justify-start px-4',
            )}
            key={item.key}
            onClick={item.onClick}
          >
            {item.icon}
            <span className="text-xs font-normal text-icon-main">
              {item.label}
            </span>
          </div>
        ))}
      </div>
      <div className="w-full">
        <div
          id="connect-button-sidebar"
          className={cn(
            'flex flex-col items-center justify-center gap-1 cursor-pointer p-2 rounded-md w-[55px] hover:bg-hover-icon duration-500 m-1',
            isSidebarOpen && 'w-full flex-row justify-start px-4',
            'hidden',
          )}
          key="connect"
          // onClick={() => navigate(MAIN_ROUTES.CONNECT)}
        >
          <Icon.Connect />
          <span className="text-xs text-icon-main">Connect</span>
        </div>
        <div
          id="credits-button-sidebar"
          className={cn(
            'flex flex-col items-center justify-center gap-1 cursor-pointer p-2 rounded-md w-[55px] hover:bg-hover-icon duration-500 m-1',
            isSidebarOpen && 'w-full flex-row justify-start px-4',
          )}
          key="credits"
          onClick={() => window.open('https://salinaapp.canny.io', '_blank')}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                className={cn(
                  'flex flex-col items-center justify-center gap-1',
                  isSidebarOpen && 'flex-row justify-start',
                )}
              >
                <Icon.Feedback className="text-icon-main" />
                <span className="text-xs font-normal text-icon-main">
                  Feedback
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>Give Feedback</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div
          className={cn(
            'flex justify-center items-center',
            isSidebarOpen && 'justify-start mx-6',
          )}
        >
          <span
            className={cn(
              '!text-xxs text-center text-icon-main/40 m-0 mt-4',
              isSidebarOpen && 'mt-2',
            )}
          >
            {CONFIG.APP_VERSION}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
