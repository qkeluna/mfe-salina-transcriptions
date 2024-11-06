/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable prefer-const */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unescaped-entities */
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
// import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
// import { useToast } from '@/components/ui/use-toast';
// import { toastLang } from '@/lib/lang/toastLang';
import { Astronaut } from '@/assets/icons';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import useMediaQuery from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { AnimatePresence, motion } from 'framer-motion';
import { debounce } from 'lodash';
import AgentChatModule from '../Agents/AgentsChatModule';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import ErrorPage from '../errors/ErrorPage';
import InstructLeftPanel from './InstructLeftPanel';
import InstructRightPanel from './InstructRightPanel';

const InstructBot = () => {
  // const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const agentId = searchParams.get('agentId');
  const shareId = searchParams.get('share_id');

  const { currentThreadId, isAgentOpen, setIsAgentOpen } = useAgentListStore([
    'currentThreadId',
    'isAgentOpen',
    'setIsAgentOpen',
  ]);
  const { getAgents } = userAgentService();
  const { setAgentDetails, payloads, setPayloads, chat, setChat } =
    useChatStore([
      'setAgentDetails',
      'payloads',
      'setPayloads',
      'chat',
      'setChat',
    ]);

  const { user } = useAuthStore();

  const isIpadView = useMediaQuery('(max-width: 1024px)');

  const toggleAgentChat = () => {
    setIsAgentOpen(!isAgentOpen);
  };

  const toggleAgentChatDebounced = debounce(toggleAgentChat, 200);

  const {
    isLoading: agentsLoading,
    isError: agentsError,
    error: agentError,
    data: agents,
  } = getAgents({
    initialPayload: {
      _id: agentId as string,
      ...(!shareId && { user_id: user?._id }),
    },
    retry: 0,
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  useEffect(() => {
    if (!agentId && !currentThreadId) return;
    setPayloads({
      ...payloads,
      agentId,
    });

    setAgentDetails(agentsDataMemo[0]);
    setChat({ ...chat, instructChatActive: false });
  }, [agentId]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [, setContainerWidth] = useState(280);

  useLayoutEffect(() => {
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { clientWidth } = entry.target as HTMLElement;
        setContainerWidth(clientWidth);
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // useEffect(() => {
  //   if (agentError) {
  //     navigate(MAIN_ROUTES.HOME);
  //   }
  // }, [agentError]);

  if (agentsError || agentError) {
    return <ErrorPage />;
  }

  if (agentsLoading && !agentError) {
    return (
      <div>
        <div className="absolute left-0 w-screen h-16 bg-background-main -top-20" />
        <div className="absolute top-[15em]">
          <AnimatedLoader
            className="!me-0 text-text-paragraph"
            height={35}
            width={35}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-center w-full h-full overflow-x-hidden">
      <ResizablePanelGroup
        direction="horizontal"
        className="w-full overflow-x-hidden"
      >
        <ResizablePanel
          className={cn(
            'min-w-[380px] h-[96dvh] border-r border-stroke-card overflow-x-hidden',
            isIpadView && 'min-w-[300px]',
          )}
        >
          <div className="flex-1 ">
            <InstructLeftPanel agentDetails={agentsDataMemo[0]} />
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel className="min-w-[360px]">
          <div className="flex-1">
            <InstructRightPanel />
          </div>
        </ResizablePanel>
        {/* <ResizableHandle withHandle /> */}

        <AnimatePresence mode="popLayout">
          {isAgentOpen && (
            <motion.div
              key="agent-chat"
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: '0%' }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{
                duration: 0.5,
                type: 'spring',
                ease: 'easeOut',
                delay: 0,
              }}
              className="h-screen overflow-x-hidden border-l border-stroke-card"
            >
              <AgentChatModule agents={agentsDataMemo} />
            </motion.div>
          )}
          <motion.div
            key="agent-icon"
            className="w-[56px] flex justify-center bg-background-main h-screen border-l border-stroke-card"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: '0%' }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.3 }}
          >
            <div
              className="h-10 p-2 mt-2 duration-300 rounded-md cursor-pointer hover:bg-hover-dropdown"
              onClick={toggleAgentChatDebounced}
            >
              <Astronaut className="w-6 h-6 text-icon-main" />
            </div>
          </motion.div>
        </AnimatePresence>
      </ResizablePanelGroup>
    </div>
  );
};

export default InstructBot;
