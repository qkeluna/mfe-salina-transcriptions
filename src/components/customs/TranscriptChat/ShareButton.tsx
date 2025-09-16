import Button from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IShareChatRequestPayload,
  IShareChatResponsePayload,
} from '@/lib/typings/IBebotChatHistory';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMutation } from 'react-query';

interface Props {
  isDeleting?: boolean;
}

const ShareButton = ({ isDeleting }: Props) => {
  // Stores
  const { setIsSharing } = useChatStore(['setIsSharing']);
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const { setShare } = useMainStore(['setShare']);

  // Services
  const { shareChat } = chatHistoryService();
  const { mutateAsync: shareChatMutation, isLoading: isShareLoading } =
    useMutation(shareChat);

  const handleShareChat = (payload: IShareChatRequestPayload) => {
    setIsSharing(true);

    shareChatMutation(payload, {
      onSuccess: (response: IShareChatResponsePayload) => {
        setShare({
          shareModalOpen: true,
          shareLink: response.data.share_id,
          isShareMode: false,
        });
        setSelectedChatIds([]);
        setIsSharing(false);
      },
      onError: (error: any) => {
        setIsSharing(false);

        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  return (
    <div className="flex items-center justify-center">
      <div className="fixed bottom-16 flex gap-3">
        <Button
          id="share-messages-button-chatroom"
          variant="secondary"
          className="relative ml-6 mr-4 w-full md:w-full"
          onClick={() => {
            handleShareChat({
              messages: selectedChatIds,
            });
          }}
          loading={isShareLoading}
          disabled={
            !selectedChatIds ||
            selectedChatIds.length === 0 ||
            isShareLoading ||
            isDeleting
          }
        >
          Share Messages
        </Button>
        <Button
          id="cancel-share-button-chatroom"
          variant="outline"
          onClick={() =>
            setShare({
              isShareMode: false,
              shareModalOpen: false,
              shareLink: '',
            })
          }
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default ShareButton;
