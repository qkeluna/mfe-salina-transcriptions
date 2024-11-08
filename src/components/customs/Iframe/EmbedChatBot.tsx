/* eslint-disable jsx-a11y/control-has-associated-label */
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { IAgentHomepageResponsePayload } from '@/lib/typings/IAgentHomepage';
import { UserData } from '@/lib/typings/IUserDetailsResponse';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { CONFIG } from '@/config/config';
import { ellipseText } from '@/lib/helpers/ellipseText';
import BotChat from './BotChat';
import UserChat from './UserChat';
import EmbedChatBar from './EmbedChatBar';

type Props = {
  agentDetails: IAgentHomepageResponsePayload;
  userData: UserData;
};

const EmbedChatBot = ({ agentDetails, userData }: Props) => {
  const parentChat = useRef<HTMLDivElement>(null);

  const scrollToBotom = useScrollToBottom();

  const { userMessage, botResponse } = useChatBotResponseStore();

  useEffect(() => {
    if (botResponse.isTyping) {
      scrollToBotom(parentChat);
    }
  }, [botResponse.chatJoinedTextResponse, botResponse.isFetching]);

  return (
    <div
      className={cn('bg-blue-500/0 h-full w-full grid grid-rows-[1fr_5rem]')}
      //   style={{
      //     borderRadius: frameRadius!,
      //     border: `${frameThickness} solid ${frameTheme}`,
      //   }}
    >
      <div
        ref={parentChat}
        className="scrollbar px-10 pt-10 h-full space-y-[1rem] pb-5"
      >
        {/* bot */}

        <BotChat
          avatarUrl={agentDetails.data[0].avatar! || ''}
          agentName={agentDetails.data[0].agent_name || ''}
          isHistory
          welcomeMessage={agentDetails.data[0].welcome_message || ''}
        />

        {/* user */}
        {userMessage && (
          <UserChat
            name={ellipseText(userData?.username!, 20)}
            avatarUrl={`${CONFIG.API_URL}${userData?.profile_image}`}
            message={userMessage!}
          />
        )}

        {(botResponse.chatJoinedTextResponse !== '' ||
          botResponse.isTyping) && (
          <BotChat
            avatarUrl={agentDetails.data[0]?.avatar! || ''}
            agentName={agentDetails.data[0]?.agent_name || ''}
            isFetching={botResponse.isFetching}
            botResponse={botResponse.chatJoinedTextResponse}
          />
        )}
      </div>

      <EmbedChatBar agentPrompt={agentDetails.data[0].prompt || ''} />
    </div>
  );
};

export default EmbedChatBot;
