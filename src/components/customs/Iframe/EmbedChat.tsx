import { embedChatDataService } from '@/dataServices/embed/embedChatDataService';
import { UserData } from '@/lib/typings/IUserDetailsResponse';
import { useSearchParams } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import { useAuthStore } from '@/zustand/stores/authStore';
import EmbedChatBot from './EmbedChatBot';
import EmbedInstructBot from './EmbedInstructBot';

const EmbedChat = () => {
  const { getUserDetails, getAgentDetails } = embedChatDataService();

  const [searchParams] = useSearchParams();
  const { setSalinaToken } = useAuthStore();

  const authToken = searchParams.get('t1');
  const refreshToken = searchParams.get('t2');

  useLayoutEffect(() => {
    if (authToken && refreshToken) {
      setSalinaToken({ access_token: authToken, refresh_token: refreshToken });
    }
  }, [authToken, refreshToken]);

  const { data: userData, isLoading: isUserDetailsLoading } =
    getUserDetails(true);
  const { data: agentDetails, isLoading: isAgentDetailsLoading } =
    getAgentDetails(true);

  if (isAgentDetailsLoading || isUserDetailsLoading)
    return (
      <div className="flex justify-center items-center h-[10rem] ">
        <p className="mix-blend-difference">loading</p>
      </div>
    );

  if (!agentDetails || !userData)
    return (
      <div className="flex justify-center items-center h-[10rem]">
        <p>No Agent Found</p>
      </div>
    );

  return (
    <div className="h-full">
      {agentDetails.data[0].agent_type === 'chat_bot' && (
        <EmbedChatBot
          agentDetails={agentDetails}
          userData={userData?.data as UserData}
        />
      )}

      {agentDetails.data[0].agent_type === 'instruct_bot' && (
        <EmbedInstructBot
          agentDetails={agentDetails.data[0]}
          userData={userData?.data as UserData}
        />
      )}
    </div>
  );
};

export default EmbedChat;
