/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unescaped-entities */
import { useSearchParams } from 'react-router-dom';
// import { userAgentService } from '@/dataServices/buboy/userAgent';
// import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
// import { chatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo } from 'react';
// import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
// import { toastLang } from '@/lib/lang/toastLang';
// import { errorLang } from '@/lib/lang/errorLang';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { agentServices } from '@/dataServices/buboy/agentServices';
import { useQueryClient } from 'react-query';
// import InstructLeftPanel from './InstructLeftPanel';
// import InstructRightPanel from './InstructRightPanel';
// import AgentChatModule from '../Agents/AgentsChatModule';
import { Astronaut } from '@/assets/icons';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { AnimatePresence, motion } from 'framer-motion';
import { debounce } from 'lodash';
import AgentShareModule from '../../Agents/AgentShareModule';
import { AnimatedLoader } from '../../AnimatedLoader/AnimatedLoader';
import ShareInstructLeftPanel from './ShareInstructLeftPanel';
import ShareInstructRightPanel from './ShareInstructRightPanel';

const ShareInstructBot = () => {
  //   const { toast } = useToast();
  const [searchParams] = useSearchParams();
  //   const chatRoomId = searchParams.get('chatRoomId');
  //   const agentId = searchParams.get('agentId');
  const { setAgentDetails } = useChatStore(['setAgentDetails']);
  const { isAgentOpen, setIsAgentOpen } = useAgentListStore([
    'isAgentOpen',
    'setIsAgentOpen',
  ]);
  const shareId = searchParams.get('share_id');

  const { getShareAgents } = agentServices();
  const queryClient = useQueryClient();

  const toggleAgentChat = () => {
    setIsAgentOpen(!isAgentOpen);
  };

  const toggleAgentChatDebounced = debounce(toggleAgentChat, 200);

  //   const { setCurrentRoomId } = useChatroomStore();
  //   const { setAgentDetails, payloads, setPayloads, chat, setChat } = chatStore();

  //   const getAgentDetails = async () => {
  //     if (!agentId) return;
  //     try {
  //       const data = await getAgentsDao({
  //         _id: agentId,
  //       });

  //       setAgentDetails(data.data[0]);
  //     } catch (error) {
  //       const {errorMessage} = extractServerErrorMessage(error);
  //       toast({
  //         variant: 'destructive',
  //         title: toastLang.error,
  //         description: message || errorLang.email,
  //       });
  //     }
  //   };

  const {
    isLoading: agentsLoading,
    isError: agentsError,
    data: agents,
  } = getShareAgents({
    share_id: shareId!,
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  useEffect(() => {
    if (agents) {
      setAgentDetails(agents.pages[0].data[0].agent[0]);
    }
  }, [agents]);

  const refetchCommercialUrl = async () => {
    await queryClient.invalidateQueries(
      agentsDataMemo[0].agent[0].commercial_url,
    );
  };

  useEffect(() => {
    if (!agentsLoading && !agentsError && agents) {
      refetchCommercialUrl();
    }
  }, [agentsLoading, agentsError, agents]);

  //   useEffect(() => {
  //     if (!agentId && !chatRoomId) return;
  //     setPayloads({
  //       ...payloads,
  //       agentId,
  //       chatRoomId,
  //     });

  //     setCurrentRoomId(chatRoomId!);
  //     setChat({ ...chat, instructChatActive: false });
  //     getAgentDetails();
  //   }, [agentId, chatRoomId]);

  if (agentsLoading) {
    return (
      <div>
        <div className="absolute top-[10em]">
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
    <div className="h-full w-full flex items-start justify-center overflow-x-hidden">
      <ResizablePanelGroup
        direction="horizontal"
        className="w-full overflow-x-hidden"
      >
        <ResizablePanel className="min-w-[380px]  h-[96dvh] border-r border-stroke-card">
          <div className="flex-1">
            {agentsDataMemo.length > 0 &&
              agentsDataMemo[0].agent.length > 0 && (
                <ShareInstructLeftPanel
                  agentId={agentsDataMemo[0].agent[0]._id}
                  agentName={agentsDataMemo[0].agent[0].agent_name}
                  prompt={agentsDataMemo[0].agent[0].prompt}
                  avatar={agentsDataMemo[0].agent[0].avatar_link || ''}
                  // agentDesc={agentsDataMemo[0].agent[0].agent_description}
                />
              )}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel className="min-w-[360px] ">
          <div className="flex-1">
            <ShareInstructRightPanel />
          </div>
        </ResizablePanel>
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
              className="h-[94dvh] border-l border-stroke-card overflow-x-hidden overflow-y-hidden"
            >
              {agentsDataMemo.length > 0 &&
                agentsDataMemo[0].agent.length > 0 && (
                  <AgentShareModule
                    agentId={agentsDataMemo[0].agent[0]._id}
                    avatar={agentsDataMemo[0].agent[0].avatar_link || ''}
                    agentName={agentsDataMemo[0].agent[0].agent_name}
                    agentDesc={agentsDataMemo[0].agent[0].agent_description}
                    agentType={agentsDataMemo[0].agent[0].agent_type}
                    shareId={agentsDataMemo[0].agent[0].share_id}
                    sharedWith={
                      agentsDataMemo[0].agent[0].shared_with
                        ? agentsDataMemo[0].agent[0].shared_with.join(', ')
                        : ''
                    }
                    createdBy={`${agentsDataMemo[0].user.first_name} ${agentsDataMemo[0].user.last_name}`}
                    // commercialUrl={agentsDataMemo[0].agent[0].commercial_url}
                    userId={agentsDataMemo[0].agent[0].user_id}
                    totalLikes={agentsDataMemo[0]?.agent_total_likes}
                    totalMission={agentsDataMemo[0]?.agent_total_mission}
                    totalShares={agentsDataMemo[0]?.agent_total_share}
                    totalViews={agentsDataMemo[0]?.agent_total_view}
                    isPublic={agentsDataMemo[0].agent[0].is_public === true}
                  />
                )}
            </motion.div>
          )}
          <motion.div
            key="agent-icon"
            className="w-[56px] flex justify-center bg-background-main h-[92dvh] border-l border-stroke-card"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: '0%' }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="p-2 rounded-md h-10 cursor-pointer mt-2 hover:bg-hover-dropdown duration-300"
              onClick={toggleAgentChatDebounced}
            >
              <Astronaut className="w-6 h-6 text-text-paragraph" />
            </div>
          </motion.div>
        </AnimatePresence>
      </ResizablePanelGroup>
    </div>
  );
};

export default ShareInstructBot;
