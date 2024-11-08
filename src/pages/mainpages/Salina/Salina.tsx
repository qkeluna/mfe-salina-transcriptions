import ChatNav from '@/components/customs/ChatNav/ChatNav';
import { ChatBubble, Wand, BookIcon } from '@/assets/icons';
import { Flex } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import { useSearchParams, Outlet, useNavigate } from 'react-router-dom';

type Props = {
  hasTranscription?: boolean;
};

const Salina = ({ hasTranscription }: Props) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId') || '';
  const roomId = searchParams.get('roomId') || '';
  const fileId = searchParams.get('fileId');
  const type = searchParams.get('type');
  const isDoneProcessing = processId || fileId;
  const params = isDoneProcessing
    ? `processId=${processId}&roomId=${roomId}&fileId=${fileId}&type=${type}`
    : '';
  const isDisabled = !processId || !fileId;

  const navRoutes = [
    {
      path: `/video/chat?${params}`,
      icon: <ChatBubble className="w-3.5" />,
      name: 'Chat',
      key: 'chat',
      disable: isDisabled,
    },
    {
      path: `/video/learn/summary?${params}`,
      icon: <BookIcon className="w-3.5" />,
      name: 'Learn',
      key: 'learn',
      disable: isDisabled,
    },
    {
      path: `/video/create`,
      icon: <Wand className="w-3.5" />,
      name: 'Create',
      key: 'create',
      disable: true,
    },
  ];

  const handleNavigate = () => {
    navigate(`/transcription?${params}`, {
      state: { prevPath: `/video/chat?${params}` },
    });
  };

  return (
    <div className="w-full bg-red-500/0 relative">
      <Flex variant="centered" className="w-full">
        <ChatNav navRoutes={navRoutes} />
        {hasTranscription && (
          <Button
            id="transcription-button-salina"
            disabled={isDisabled}
            className="bg-white absolute right-2"
            variant="outline"
            size="sm"
            onClick={handleNavigate}
          >
            Transcription
          </Button>
        )}
      </Flex>
      <Outlet />
    </div>
  );
};

export default Salina;
