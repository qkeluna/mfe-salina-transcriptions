/* eslint-disable @typescript-eslint/no-redeclare */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import ClockIcon from '@/assets/icons/ClockIcon';
import EditIcon from '@/assets/icons/EditIcon';
import StarFilledIcon from '@/assets/icons/StarFilledIcon';
import { FiCheck } from 'react-icons/fi';
import DeleteIcon from '@/assets/icons/DeleteIcon';
import { Copy } from '@/assets/icons';
import { IMessages } from '@/lib/typings/IAgentChatThread';
import { copyText } from '@/lib/helpers/copyText';
import { getDateDistanceV1 } from '@/lib/utils';
import useChatHooks from '@/hooks/useChatHooks';
import { useState } from 'react';
import { Flex } from '../Wrappers';

interface Props {
  chat: IMessages;
  onClickEditButton: () => void;
}

const InstructChatCardHeader = ({ chat, onClickEditButton }: Props) => {
  const { handleBuboyUpdateChat, handleBuboyDeleteChat } = useChatHooks();
  const [isEditClicked, setIsEditClicked] = useState(false);

  const deleteChatOnclick = () => {
    handleBuboyDeleteChat({
      _id: chat._id!,
    });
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
      <Flex variant="startCentered" className="gap-2">
        <ClockIcon className="w-4" />
        <p className="text-sm">
          {getDateDistanceV1(chat.date_created, { h: 8 })}
        </p>
      </Flex>
      <Flex variant="endCentered" className="gap-2">
        <span
          className="cursor-pointer w-[27px] flex justify-center"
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
          <Copy className="w-[15px]" />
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
          className="cursor-pointer w-[27px] flex justify-center"
          onClick={deleteChatOnclick}
        >
          <DeleteIcon className="w-[15px]" />
        </span>
      </Flex>
    </Flex>
  );
};

export default InstructChatCardHeader;
