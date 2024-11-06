import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { Label } from '@radix-ui/react-label';
import { Switch } from '@/components/ui/switch';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useMutation, useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { Flex } from '../Wrappers';

// interface Props {
//   progressLoading?: boolean;
//   isLoading?: boolean;
// }

const ChatHeader = () => {
  const {
    suggestedReply,
    setSuggestedReply,
    // videoProcessingPercentage,
    // isBotDone,
  } = useAppEvents(['suggestedReply', 'setSuggestedReply']);

  const { botResponse } = useChatBotResponseStore();

  const queryClient = useQueryClient();

  const [searchParams] = useSearchParams();

  const chatRoomId = searchParams.get('roomId');

  const { updateChatRoom } = bebotChatroomService();
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);

  const handleUpdateChatroom = async (
    chat_room_id: string,
    isSuggestedReplyOn: boolean,
  ) => {
    updateChatroomMutation(
      {
        chat_room_id,
        suggested_reply: isSuggestedReplyOn,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['chatrooms']);
          // if (chatRoomRefetch) {
          //   chatRoomRefetch();
          // }
        },
      },
    );
  };

  return (
    <Flex variant="betweenCentered" className="pt-4 pb-2 px-10">
      <Flex variant="centered" className="gap-2 w-fit">
        <Switch
          onCheckedChange={(checked) => {
            setSuggestedReply(checked);
            handleUpdateChatroom(chatRoomId as string, checked);
          }}
          checked={suggestedReply}
          id="suggested_replies"
          className="bg-[#27286D]"
          disabled={!botResponse.isDone || botResponse.isTyping}
        />
        <Label htmlFor="suggested_replies" className="text-[#000000]">
          {chatWithVideo.suggested}
        </Label>
      </Flex>
      {/* <Button
        onClick={onShare}
        variant="outline"
        size="sm"
        icon={<Share className="w-4" />}
      >
        {chatWithVideo.share}
      </Button> */}
    </Flex>
  );
};

export default ChatHeader;
