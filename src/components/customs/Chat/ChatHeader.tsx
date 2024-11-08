/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import useMediaQuery from '@/hooks/useMediaQuery';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { selectOptions } from '@/lib/static/models';
import {
  IShareChatRequestPayload,
  IShareChatResponsePayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { shareStore } from '@/zustand/stores/shareStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import { Share1Icon } from '@radix-ui/react-icons';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Flex } from '../Wrappers';

interface Props {
  progressLoading?: boolean;
  isLoading?: boolean;
  messages?: MessageType[];
  isDisabled?: boolean;
  isHideCta?: boolean;
  fileId?: string;
  // chatRoomRefetch?: () => void;
}

const ChatHeader = ({
  progressLoading,
  isLoading,
  messages,
  isDisabled,
  isHideCta,
  fileId,
  // chatRoomRefetch,
}: Props) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const chatroomId = searchParams.get('rid');

  const isPortrait = useMediaQuery('(orientation: portrait');
  const isDesktopView = useMediaQuery('(min-width: 1200px)');

  // const queryClient = useQueryClient();

  const {
    payloads,
    isLoading: isChatStoreLoading,
    isBotTyping,
    isVideoAttaching,
  } = useChatStore([
    'isBotTyping',
    'isVideoAttaching',
    'payloads',
    'isLoading',
  ]);
  const {
    setShare,
    share,
    selectedModel,
    showPdfViewer,
    showFilesSidebar,
    showAgentSidebar,
  } = useMainStore([
    'selectedModel',
    'showPdfViewer',
    'showFilesSidebar',
    'showAgentSidebar',
    'share',
    'setShare',
  ]);
  const { setPreviousButton } = shareStore();

  const { uploadToApp } = useUploadStore();
  const { updateChatRoom } = bebotChatroomService();
  const { shareChat } = chatHistoryService();

  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  const { mutateAsync: shareChatMutation, isLoading: isShareLoading } =
    useMutation(shareChat);

  const { isSuggestReply, setIsSuggestReply, currentRoomId } =
    useChatroomStore();
  const { videoDetails } = transcribeStore(['videoDetails']);

  const params = `processId=${videoDetails?._id}`;

  const selectedModelLabel = selectOptions.filter(
    (item) => item.value === selectedModel,
  )[0];

  const handleUpdateChatroom = async (
    chat_room_id: string,
    isSuggestedReplyOn: boolean,
  ) => {
    updateChatroomMutation(
      {
        chat_room_id,
        suggested_reply: isSuggestedReplyOn,
      },
      // {
      //   onSuccess: () => {
      //     queryClient.invalidateQueries(['chatrooms']);
      //     if (chatRoomRefetch) {
      //       chatRoomRefetch();
      //     }
      //   },
      // },
    );
  };

  const handleShareChat = (payload: IShareChatRequestPayload) => {
    shareChatMutation(payload, {
      onSuccess: (response: IShareChatResponsePayload) => {
        setShare({ ...share, shareLink: response._id, shareModalOpen: true });

        // if (setShareModalOpen && setShareLink) {
        //   setShareModalOpen(true);
        //   setShareLink(response._id);
        // }
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  // const handleClearAgent = () => {
  //   selectAgentMutation(
  //     {
  //       chat_id: id,
  //       agent_name: [],
  //       chat_room_id: currentRoomId as string,
  //     },
  //     {
  //       onSuccess: () => {
  //         queryClient.invalidateQueries(['chat_history']);
  //         setSelectedAgent('');
  //       },
  //     },
  //   );
  // };

  // console.log(isLoading);

  return (
    <Flex
      variant="betweenCentered"
      className="pt-4 pb-6 px-10 bg-white justify-center gap-3 md:justify-between w-[calc(100%-2rem)]"
    >
      <Flex
        variant="centered"
        className={cn(
          'gap-2 w-fit',
          (showPdfViewer || showFilesSidebar || showAgentSidebar) &&
            !isDesktopView &&
            !isPortrait &&
            'w-[95px]',
        )}
      >
        <Switch
          checked={isSuggestReply}
          onCheckedChange={(checked) => {
            setIsSuggestReply(checked);
            handleUpdateChatroom(
              (currentRoomId || payloads.chatRoomId) as string,
              checked,
            );
          }} // update chatroom also
          disabled={
            isLoading ||
            isChatStoreLoading ||
            isBotTyping ||
            progressLoading ||
            isVideoAttaching ||
            uploadToApp.UploadedFiles.length !== 0
          }
        />
        <span className="font-medium text-sm truncate">Suggested Replies</span>
      </Flex>
      <div
        className={cn(
          'hidden items-center px-3 py-1 border border-solid border-gray-500 rounded-md text-sm',
          isHideCta && '!hidden',
          videoDetails && !isHideCta ? 'min-[685px]:flex' : 'min-[455px]:flex',
        )}
      >
        <span className="h-6 w-6 rounded-full bg-single-folder group-hover:bg-white mr-4 flex items-center justify-center">
          {selectedModelLabel.icon}
        </span>
        {selectedModelLabel.label}
      </div>

      <Flex variant="centered" className="gap-2 w-fit">
        {videoDetails && !isHideCta && (
          <Button
            className="py-1 px-2 h-8 text-sm flex items-center gap-2 ml-2"
            variant="outline"
            onClick={() => {
              navigate(
                `/transcription?${params}&fileId=${fileId}&rid=${chatroomId}`,
                {
                  state: {
                    prevPath: `/chat?rid=${currentRoomId}`,
                    prevPathName: pathname,
                  },
                },
              );
            }}
            disabled={
              isLoading ||
              isVideoAttaching ||
              uploadToApp.UploadedFiles.length !== 0
            }
          >
            <div className="w-[35px] min-[448px]:w-fit">
              <p className="truncate">Transcript</p>
            </div>
          </Button>
        )}

        <Button
          variant="outline"
          className={cn(
            'py-1 px-2 h-8 text-sm flex items-center gap-2 ml-2',
            isHideCta && 'hidden',
          )}
          icon={<Share1Icon />}
          loading={isShareLoading}
          loaderColor="#27286d"
          onClick={() => {
            handleShareChat({
              // file_id: multipleFileId || [currentFileId] || undefined,
              chat_room_id: (currentRoomId! || payloads.chatRoomId!) as string,
            });
            setPreviousButton('shareConversation');
          }}
          disabled={
            (messages && messages?.length === 0) ||
            isVideoAttaching ||
            uploadToApp.UploadedFiles.length !== 0 ||
            isLoading ||
            isChatStoreLoading ||
            progressLoading ||
            isBotTyping ||
            isShareLoading ||
            isDisabled
            // !chat.latestChat
          }
        >
          <div
            className={cn(
              'w-fit',
              (showPdfViewer || showFilesSidebar || showAgentSidebar) &&
                !isDesktopView &&
                !isPortrait &&
                'w-[80px]',
            )}
          >
            <p className="truncate">Share Conversation</p>
          </div>
        </Button>
      </Flex>
    </Flex>
  );
};

export default ChatHeader;
