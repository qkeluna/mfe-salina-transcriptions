/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import { useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
// import Heading from '@/components/customs/Typography/Heading';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { markDownElements } from '@/hooks/useMarkDown';
import useStreamMessage from '@/hooks/useStreamMessage';
import { markDownElementsValue } from '@/lib/static/defaultValues';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useLearnAgentStore } from '@/zustand/stores/agentsLearnStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';
import ConceptMap from './ConceptMap';

const SingleLearnAgent = () => {
  const paentContainerRef = useRef<HTMLDivElement | null>(null);
  const { agentName } = useParams();
  const { handleStreamMessage } = useStreamMessage();
  const { user } = useAuthStore();

  const [searchParams] = useSearchParams();
  const fileId = searchParams.get('fileId');
  const roomId = searchParams.get('roomId');

  const { agentResponse, setAgentResponse, allAgents } = useLearnAgentStore([
    'agentResponse',
    'setAgentResponse',
    'allAgents',
  ]);

  const { getChatHistoryLeanBot } = chatHistoryService();

  const scrollToBottom = () => {
    if (paentContainerRef.current) {
      const { scrollHeight, clientHeight } = paentContainerRef.current;
      paentContainerRef.current.scrollTo({
        top: scrollHeight - clientHeight,
        behavior: 'smooth',
      });
    }
  };

  const handleOnDoneProgress = () => {
    setAgentResponse({ isTyping: false, isDone: true });
  };

  const handleOnProgress = (joinedText: string) => {
    const replaceSuccess = joinedText
      .replace(/\n\n/g, '\n')
      .replace(/\n/g, '\n\n')
      .replace(/"data":.*/g, '');

    setAgentResponse({
      chatJoinedTextResponse: replaceSuccess,
      isTyping: true,
      isDone: false,
    });

    if (joinedText.match(/"data":.*/g) !== null) {
      handleOnDoneProgress();
      chatBotHistory();
    }
  };

  const handleOnError = (error: any) => {
    if (!error) return;

    throw new Error(error.message);
  };

  const streamCall = () => {
    const summarizePayload = {
      user_id: user._id,
      file_id: fileId,
      agent_name: agentName,
      chat_room_id: roomId,
      remaining_tokens: 100000,
      message: '',
      model: 'gpt-4',
      platform: 'salina',
    };

    handleStreamMessage(summarizePayload, {
      onProgress: handleOnProgress,
      onDoneProgress: handleOnDoneProgress,
      onError: handleOnError,
      // abortStream: agentResponse.isTyping,
      // streamUrl: `${SALINA.CHAT.LLM_CHAT}`,
      isFormData: true,
      streamUrl: `${BEBOT.LLM.UNIFIED_QUERY}`,
    });
  };

  async function chatBotHistory() {
    if (!allAgents.length && allAgents) return;

    const agentId = allAgents.filter(
      (agent) => agent.agent_name === agentName,
    )[0]._id;

    const payload = {
      chat_room_id: roomId as string,
      agent_id: agentId,
    };

    try {
      const response = await getChatHistoryLeanBot(payload);

      if (response.data.length !== 0) {
        const agentBotResponse = response.data[0].content;
        setAgentResponse({
          chatJoinedTextResponse: agentBotResponse,
        });
        return;
      }

      streamCall();
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    setAgentResponse({
      chatJoinedTextResponse: '',
    });

    chatBotHistory();
  }, [agentName, allAgents]);

  useEffect(() => {
    if (agentResponse.isTyping) {
      scrollToBottom();
    }
  }, [agentResponse.chatJoinedTextResponse]);

  if (agentResponse.chatJoinedTextResponse === '') {
    return (
      <div className="overflow-hidden h-[98%]">
        <LearnComponentSkeleton skeletonNumber={10} />
      </div>
    );
  }

  return (
    <div
      ref={paentContainerRef}
      className="scrollbar overflow-auto h-[100%] bg-red-500/0"
    >
      {agentName === 'Concept Map' ? (
        <ConceptMap response={agentResponse.chatJoinedTextResponse} />
      ) : (
        <div className="bg-red-300/0 pt-10 pr-10">
          <div className="mt-8 mb-2 pl-8 w-full">
            <ReactMarkdown
              children={agentResponse.chatJoinedTextResponse}
              remarkPlugins={[remarkGfm]}
              components={markDownElements(markDownElementsValue)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleLearnAgent;
