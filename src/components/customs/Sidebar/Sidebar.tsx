/* eslint-disable jsx-a11y/no-static-element-interactions */
import Icon from '@/assets/icons/Icon';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { CONFIG } from '@/config/config';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';

type Props = {
  isSidebarOpen: boolean;
};

/* eslint-disable jsx-a11y/click-events-have-key-events */
const Sidebar = ({ isSidebarOpen }: Props) => {
  const sidebarItems = [
    {
      key: 'chats',
      label: 'Chats',
      onClick: () => {
        // if (CONFIG.SALINA_URL) {
        //   window.location.href = `${CONFIG.SALINA_URL}/chats/home`;
        // }
        window.location.href = MAIN_ROUTES.CHAT_COLLECTION;
      },
      icon: <Icon.ChatBubbleIcon className="text-icon-main stroke-icon-main" />,
    },
    {
      key: 'files',
      label: 'Files',
      onClick: () => {
        // if (CONFIG.SALINA_URL) {
        //   window.location.href = `${CONFIG.SALINA_URL}/files`;
        // }
        window.location.href = MAIN_ROUTES.FILES;
      },
      icon: <Icon.File className="size-5 text-icon-main stroke-icon-main" />,
      disabled: false,
    },
    {
      key: 'agents',
      label: 'Agents',
      onClick: () => {
        // if (CONFIG.SALINA_URL) {
        //   window.location.href = `${CONFIG.SALINA_URL}/my-agents`;
        // }
        window.location.href = MAIN_ROUTES.AGENTS;
      },
      icon: <Icon.Astronaut className="text-icon-main" />,
    },
    {
      key: 'notes',
      label: 'Notes',
      onClick: () => {
        // if (CONFIG.SALINA_URL) {
        //   window.location.href = `${CONFIG.SALINA_URL}/notes`;
        // }
        window.location.href = MAIN_ROUTES.NOTES;
      },
      icon: <Icon.Note className="w-5 h-5 text-icon-main" />,
    },
  ];

  return (
    <div
      className={`${
        isSidebarOpen ? 'w-full items-start px-4' : 'items-center'
      } flex flex-col justify-between gap-4 mt-3 h-full cursor-default`}
    >
      <div className="flex flex-col items-center w-full">
        {sidebarItems.map((item) => (
          <div
            id={`${item.key}-button-sidebar`}
            className={cn(
              'flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-hover-icon duration-500 p-2 py-[11px] rounded-md w-[54px] my-1',
              item.disabled && 'pointer-events-none opacity-50',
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
            'flex flex-col items-center justify-center gap-1 cursor-pointer p-2 py-[11px] rounded-md w-[55px] hover:bg-hover-icon duration-500 m-1',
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
            'flex flex-col items-center justify-center gap-1 cursor-pointer p-2 py-[11px] rounded-md w-[55px] hover:bg-hover-icon duration-500 m-1',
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
