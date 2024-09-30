/* eslint-disable jsx-a11y/no-static-element-interactions */

import { CONFIG } from "@/config/config";
import { cn } from "@/lib/utils";
// import { BsChatRightDots } from 'react-icons/bs';
// import { IoBookOutline } from 'react-icons/io5';
// import { FiEdit3 } from 'react-icons/fi';
// import { PiFileText } from 'react-icons/pi';
import {
  Astronaut,
  ChatBubbleIcon,
  Connect,
  Feedback,
  Folder,
} from "@/assets/icons";
import Note from "@/assets/icons/Note";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type Props = {
  isSidebarOpen: boolean;
};

/* eslint-disable jsx-a11y/click-events-have-key-events */
const Sidebar = ({ isSidebarOpen }: Props) => {
  // const navigate = useNavigate();
  // const location = useLocation();
  // const { pathname } = location;

  const sidebarItems = [
    {
      key: "chats",
      label: "Chats",
      onClick: () => {
        if (CONFIG.SALINA_URL) {
          window.location.href = `${CONFIG.SALINA_URL}/chats/home`;
        }

        // if (window.location.origin.includes("ai-beta")) {
        //   window.location.href = "https://ai-beta.salina.app/chats/home";
        //   return;
        // }
        // window.location.href = "https://ai-staging.salina.app/chats/home";
      },
      icon: <ChatBubbleIcon className="text-[#050505] stroke-[#050505]" />,
      // route: "https://app-staging.salina.app/chats/home",
    },
    {
      key: "files",
      label: "Files",
      onClick: () => {
        if (CONFIG.SALINA_URL) {
          window.location.href = `${CONFIG.SALINA_URL}/files`;
        }

        // if (window.location.origin.includes("ai-beta")) {
        //   window.location.href = "https://ai-beta.salina.app/files";
        //   return;
        // }
        // window.location.href = "https://ai-staging.salina.app/files";
      },
      icon: <Folder />,
      disabled: false,
      // route: "https://app-staging.salina.app/files",
    },
    {
      key: "agents",
      label: "Agents",
      onClick: () => {
        if (CONFIG.SALINA_URL) {
          window.location.href = `${CONFIG.SALINA_URL}/my-agents`;
        }

        // if (window.location.origin.includes("ai-beta")) {
        //   window.location.href = "https://ai-beta.salina.app/my-agents";
        //   return;
        // }
        // window.location.href = "https://ai-staging.salina.app/my-agents";
      },
      icon: <Astronaut />,
      // route: "https://app-staging.salina.app/my-agents",
    },
    {
      key: "notes",
      label: "Notes",
      onClick: () => {
        if (CONFIG.SALINA_URL) {
          window.location.href = `${CONFIG.SALINA_URL}/notes`;
        }

        // if (window.location.origin.includes("ai-beta")) {
        //   window.location.href = "https://ai-beta.salina.app/notes";
        //   return;
        // }
        // window.location.href = "https://ai-staging.salina.app/notes";
      },
      // route: "https://app-staging.salina.app/notes",
      icon: <Note className="w-5 h-5" />,
    },
    // {
    //   key: 'docs',
    //   label: 'Docs',
    //   onClick: () => {
    //     // window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
    //   },
    //   icon: <PiFileText className="text-black text-xl" />,
    // },
    // {
    //   key: 'post',
    //   label: 'Posts',
    //   onClick: () => {
    //     // window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
    //   },
    //   icon: <FiEdit3 className="text-black text-xl" />,
    // },
  ];

  return (
    <div className="flex flex-col items-center justify-between gap-4 mt-3 h-full">
      <div>
        {sidebarItems.map((item) => (
          <div
            className={cn(
              "flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-gray-400/50 duration-500 p-2 rounded-md w-[64px] my-1",
              item.disabled && "pointer-events-none opacity-50",
              isSidebarOpen && "w-[200px] flex-row justify-start mx-4"
            )}
            key={item.key}
            onClick={item.onClick}
          >
            {item.icon}
            <span className="text-xs font-normal text-[#050505]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
      <div>
        {/* <div className="flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-slate-100 p-2 rounded-md w-12">
          <a
            className="text-[11.5px]"
            data-canny-link
            href="https://salinaapp.canny.io"
            target="_blank"
            rel="noreferrer"
          >
            <MdOutlineFeedback className="text-2xl" />
            Feedback
          </a>
        </div> */}
        <div
          className={cn(
            "flex flex-col items-center justify-center gap-1 cursor-pointer p-2 rounded-md w-[55px] hover:bg-gray-400/50 duration-500 m-1",
            isSidebarOpen && "w-[200px] flex-row justify-start mx-4"
          )}
          key="connect"
          onClick={() => {
            window.location.href = "https://ai-staging.salina.app/connect";
          }}
        >
          <Connect />
          <span className="text-xs">Connect</span>
        </div>
        <div
          className={cn(
            "flex flex-col items-center justify-center gap-1 cursor-pointer p-2 rounded-md w-[55px] hover:bg-gray-400/50 duration-500 m-1",
            isSidebarOpen && "w-[200px] flex-row justify-start mx-4"
          )}
          key="credits"
          onClick={() => window.open("https://salinaapp.canny.io", "_blank")}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                className={cn(
                  "flex flex-col items-center justify-center gap-1",
                  isSidebarOpen && "flex-row justify-start"
                )}
              >
                <Feedback />
                <span className="text-xs font-normal">Feedback</span>
              </TooltipTrigger>
              <TooltipContent>
                <p>Give Feedback</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {/* <div
          className="flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-slate-100 p-2 rounded-md w-12"
          key="credits"
          onClick={() => {
            navigate(MAIN_ROUTES.CREDITS);
          }}
        >
          <AiOutlineDollar className="text-2xl" />
          <span className="text-xs font-medium">Credits</span>
        </div>
        <div
          className="flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-slate-100 p-2 rounded-md w-12"
          key="settings"
          onClick={() => {
            navigate(MAIN_ROUTES.ACCOUNT_SETTINGS);
          }}
        >
          <AiOutlineSetting className="text-2xl" />
          <span className="text-xs font-medium">Settings</span>
        </div> */}
        <div
          className={cn(
            "flex justify-center items-center",
            isSidebarOpen && "justify-start mx-6"
          )}
        >
          <span
            className={`text-xxs text-center text-black/40 m-0 mt-4 ${isSidebarOpen ? "mt-2" : "mt-4"}`}
            // className={cn(
            //   'text-xxs text-center text-black/40 m-0 mt-4',
            //   isSidebarOpen && 'mt-2',
            // )}
          >
            {CONFIG.APP_VERSION}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
