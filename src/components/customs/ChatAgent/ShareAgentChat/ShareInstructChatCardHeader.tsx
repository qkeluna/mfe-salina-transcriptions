/* eslint-disable @typescript-eslint/no-redeclare */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { Copy } from '@/assets/icons';
import ClockIcon from '@/assets/icons/ClockIcon';
import DeleteIcon from '@/assets/icons/DeleteIcon';
import EditIcon from '@/assets/icons/EditIcon';
import StarFilledIcon from '@/assets/icons/StarFilledIcon';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import {
  IGuestMessage,
  IMessageDeletePayload,
} from '@/lib/typings/IAgentChatThread';
import { getDateDistanceV1 } from '@/lib/utils';
import { useState } from 'react';
import { FiCheck } from 'react-icons/fi';
import { useMutation, useQueryClient } from 'react-query';
import { Flex } from '../../Wrappers';

interface Props {
  chat: IGuestMessage;
  onClickEditButton: () => void;
  refetch?: () => void;
}

const ShareInstructChatCardHeader = ({
  chat,
  onClickEditButton,
  refetch,
}: Props) => {
  const { handleBuboyUpdateChat } = useChatHooks();
  const [isEditClicked, setIsEditClicked] = useState(false);
  const { deleteMessage } = messageThreadService();
  const queryClient = useQueryClient();
  const { mutateAsync: mutateDeleteBuboyChat } = useMutation(deleteMessage);

  const handleBuboyDeleteChat = async (payload: IMessageDeletePayload) => {
    try {
      await mutateDeleteBuboyChat(payload);
      queryClient.invalidateQueries(['message_thread']);
      if (refetch) refetch();
    } catch (error) {
      console.error(error);
    }
  };

  const pinChatOnClick = () => {
    const payload = {
      _id: chat._id,
      feedback: chat.feedback,
      is_pinned: !chat.is_pinned,
    };
    handleBuboyUpdateChat(payload);
  };

  const onClickEdit = () => {
    onClickEditButton();
    setIsEditClicked((prev) => !prev);
  };

  return (
    <Flex variant="betweenCentered">
      <Flex variant="startCentered" className="gap-2 text-text-paragraph">
        <ClockIcon className="w-4" />
        <p className="text-sm">
          {getDateDistanceV1(chat.date_created, { h: 8 })}
        </p>
      </Flex>
      <Flex variant="endCentered" className="gap-2">
        <span
          className="cursor-pointer w-[27px] justify-center hidden"
          onClick={onClickEdit}
        >
          {isEditClicked ? (
            <FiCheck className="w-[26px]" />
          ) : (
            <EditIcon className="w-[26px]" />
          )}
        </span>
        <span
          onClick={() => copyText(chat.content!)}
          className="cursor-pointer w-[27px] flex justify-center"
        >
          <Copy className="w-[15px] text-text-paragraph" />
        </span>
        <span
          className="cursor-pointer w-[27px] flex justify-center"
          onClick={pinChatOnClick}
        >
          <StarFilledIcon
            className={`w-[25px] ${
              chat.is_pinned ? 'fill-[#F0AD00]' : 'fill-gray-400'
            }`}
          />
        </span>
        <span
          className="cursor-pointer w-[27px] justify-center hidden"
          onClick={() => handleBuboyDeleteChat({ _id: chat._id })}
        >
          <DeleteIcon className="w-[15px]" />
        </span>
      </Flex>
    </Flex>
  );
};

export default ShareInstructChatCardHeader;
