/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-underscore-dangle */
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/zustand/stores/authStore';
import { toast } from '@/components/ui/use-toast';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import IframeResultViewInstructBot from './IframeSettings/IframeResultViewInstructBot';
import IframeSettingsViewInstructBot from './IframeSettings/IframeSettingsViewInstructBot';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';

const ChatCustomizationForInstructBot = () => {
  const { getSingleAgent } = userAgentService();
  const { user } = useAuthStore();
  const [searchParams] = useSearchParams();
  const agentIdFromParams = searchParams.get('agentId');

  const {
    data: agentData,
    isLoading: isLoadingAgent,
    error,
  } = getSingleAgent({
    payload: { _id: agentIdFromParams!, user_id: user?._id },
    enabled: !!agentIdFromParams,
  });

  if (isLoadingAgent) {
    return (
      <div className="flex justify-center items-center">
        <AnimatedLoader
          className="!me-0 text-text-paragraph"
          height={35}
          width={35}
        />
      </div>
    );
  }

  if (!agentData && !isLoadingAgent) {
    const { message } = extractServerErrorMessage(error);

    toast({
      variant: 'destructive',
      title: 'Something went wrong',
      description: message || 'error fetching location',
    });
    return (
      <div className="bg-red-500/0 flex justify-center items-center">
        <p>No Angent Found</p>
      </div>
    );
  }

  return (
    <div className="bg-blue-500/0 flex h-[calc(100svh-3.5rem)]">
      <div className="bg-primary-foreground border-r w-[80%] max-w-[40rem] border-stroke-card">
        <IframeSettingsViewInstructBot agentDetails={agentData?.data[0]!} />
      </div>

      <div className="bg-green-500/0 rounded-md w-[100%] min-w-0">
        <IframeResultViewInstructBot agentDetails={agentData?.data[0]!} />
      </div>
    </div>
  );
};

export default ChatCustomizationForInstructBot;
