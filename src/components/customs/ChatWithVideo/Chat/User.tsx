/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable import/no-cycle */
import { Copy, Delete } from '@/assets/icons';
import { Button, Checkbox } from '@/components/ui';
import useDeleteChatService from '@/dataServices/salina/deleteChat';
import { copyText } from '@/lib/helpers/copyText';
import { IchatHistorySchema } from '@/lib/typings/ISalinaChatHistory';
import { IChat, useAppEvents } from '@/zustand/stores/AppEvents';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { DateTime } from 'luxon';
import { useRef, useState } from 'react';
import { AiOutlineShareAlt } from 'react-icons/ai';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import remarkGfm from 'remark-gfm';
import { Avatar } from '..';
import CustomCode from '../../CustomElements/CustomCode';
import UploadedFiles from '../../MyFiles/UploadedFiles';
import { Flex } from '../../Wrappers';
// import Uploaded from '../Uploaded';

interface Props {
  chat?: IChat;
  chatResponse?: IchatHistorySchema;
  isHistory?: boolean;
}

const User = ({ chat, chatResponse, isHistory }: Props) => {
  const currentRef = useRef<HTMLDivElement>(null);
  const { deleteChat } = useAppEvents(['deleteChat']);
  const { share, setShare } = useMainStore(['share', 'setShare']);
  const { setSelectedChatIds, selectedChatIds } = useChatroomStore();
  const { botResponse } = useChatBotResponseStore();
  const { useDeleteChat } = useDeleteChatService();

  const { mutateAsync: mutateDelete } = useMutation(useDeleteChat);

  const [chatDelete, setChatDelete] = useState<boolean>(false);

  const styleIfNotChatHistoryIcon = !isHistory ? 'icon' : '';

  const iconStyle =
    'w-5 hover:scale-90 duration-200 transition-all cursor-pointer';

  const relativeDateCreated = DateTime.fromFormat(
    chatResponse?.date_created || '',
    'yyyy-MM-dd HH:mm:ss',
  )
    .plus({ hour: 8 })
    .toRelative();

  const duration = DateTime.now().diff(
    DateTime.fromFormat(
      chatResponse?.date_created || '',
      'yyyy-MM-dd HH:mm:ss',
    ).plus({
      hour: 8,
    }),
    'days',
  ).days;

  const setDeleteChat = async () => {
    if (chatDelete) return;

    setChatDelete(true);
    try {
      await mutateDelete({ chat_id: chatResponse?._id || '' });
      deleteChat(chatResponse?._id || '');
    } catch (error) {
      console.error(error);
    } finally {
      setChatDelete(false);
    }
  };

  if (chatResponse?.content === null) return <UploadedFiles isHistory />;

  return (
    <div className="flex items-center justify-between">
      {share.isShareMode && (
        <Checkbox
          className="mt-10"
          onCheckedChange={(checked) => {
            if (checked) {
              if (selectedChatIds) {
                setSelectedChatIds([
                  ...selectedChatIds,
                  chatResponse?._id as string,
                ]);
              } else {
                setSelectedChatIds([chatResponse?._id as string]);
              }
            } else if (selectedChatIds && !checked) {
              const filteredArray = selectedChatIds.filter(
                (item) => item !== (chatResponse?._id as string),
              );
              setSelectedChatIds(filteredArray);
            } else {
              setSelectedChatIds([]);
            }
          }}
        />
      )}
      <Flex variant="centeredEnd" className="w-full flex-col my-3">
        <Avatar isFor="user" />
        <div
          className="bg-gray-200 w-fit max-w-[95%] text-left px-4 py-2 rounded-lg text-sm mb-4"
          ref={currentRef}
        >
          <ReactMarkdown
            children={
              typeof chat?.chat === 'object'
                ? chat?.chat.join('')
                : chat?.chat || chatResponse?.content
            }
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children, ...props }) => (
                <h1
                  className="text-4xl font-extrabold tracking-tight lg:text-5xl"
                  {...props}
                >
                  {children}
                </h1>
              ),
              h2: ({ children, ...props }) => (
                <h2
                  className="pb-2 text-[1.25rem] font-semibold tracking-tight first:mt-0"
                  {...props}
                >
                  {children}
                </h2>
              ),
              h3: ({ children, ...props }) => (
                <h3
                  className="text-2xl font-semibold tracking-tight"
                  {...props}
                >
                  {children}
                </h3>
              ),
              h4: ({ children, ...props }) => (
                <h4 className="text-xl font-semibold tracking-tight" {...props}>
                  {children}
                </h4>
              ),
              ul: ({ children, ...props }) => (
                <ul className="list-disc ml-5 mt-1 mb-2" {...props}>
                  {children}
                </ul>
              ),
              ol: ({ children, ...props }) => (
                <ul className="list-decimal ml-5 mt-1 mb-2" {...props}>
                  {children}
                </ul>
              ),
              blockquote: ({ children, ...props }) => (
                <blockquote className="mt-6 border-l-2 pl-6 italic" {...props}>
                  {children}
                </blockquote>
              ),
              p: ({ children, ...props }) => (
                <p
                  className="mb-4 whitespace-pre-line break-words text-[0.968rem] leading-7"
                  {...props}
                >
                  {children}
                </p>
              ),
              a: ({ children, ...props }) => (
                <a
                  className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#B7CBFF] hover:bg-[#27286D] px-1 rounded-full"
                  target="_blank"
                  {...props}
                >
                  {children}
                </a>
              ),
              sub: ({ children, ...props }) => (
                <sub
                  className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#B7CBFF] hover:bg-[#27286D] px-1 rounded-full"
                  {...props}
                >
                  {children}
                </sub>
              ),
              sup: ({ children, ...props }) => (
                <sub
                  className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#B7CBFF] hover:bg-[#27286D] px-1 rounded-full"
                  {...props}
                >
                  {children}
                </sub>
              ),
              table: ({ node, ...props }) => (
                <table className="custom-table overflow-auto" {...props} />
              ),
              th: ({ node, ...props }) => (
                <th className="custom-table min-w-[100px] th" {...props} />
              ),
              td: ({ node, ...props }) => (
                <td className="custom-table td min-w-[100px]" {...props} />
              ),
              code: ({ children, ...props }) => (
                <CustomCode
                  chatId={typeof chat?.chat_id === 'string' ? chat.chat_id : ''}
                  className="scrollbar border-none bg-[#e7ebef] custom-code"
                  {...props}
                >
                  {children}
                </CustomCode>
              ),
              pre: ({ children, ...props }) => (
                <pre className="scrollbar" {...props}>
                  {children}
                </pre>
              ),
            }}
          />
          {/* <BodyText level={5} className="whitespace-pre-line w-full truncate">
          {chat?.chat}
        </BodyText> */}

          {!botResponse.isTyping && (
            <Flex
              variant="startCentered"
              className="gap-3 [&>.icon]:scale-0  w-full my-3 "
            >
              <Button
                id="share-button-user"
                variant="ghost"
                className="h-5 w-5 p-0 flex items-center justify-center"
                onClick={() =>
                  setShare({ ...share, isShareMode: !share.isShareMode })
                }
              >
                <AiOutlineShareAlt className="text-black text-xl" />
              </Button>
              <Button
                id="copy-button-user"
                variant="ghost"
                className="h-5 w-5 p-0 flex items-center justify-center"
                onClick={() => {
                  if (currentRef && currentRef.current) {
                    copyText(currentRef.current.innerText);
                  }
                }}
              >
                <Copy
                  className={`${iconStyle} ${styleIfNotChatHistoryIcon} `}
                />
              </Button>

              <Delete
                onClick={setDeleteChat}
                className={`${iconStyle} ${
                  chatDelete && 'cursor-wait'
                } ${styleIfNotChatHistoryIcon}`}
              />
            </Flex>
          )}
        </div>
        {!botResponse.isTyping && (
          <span className="text-left text-xxs opacity-40">
            {duration > 7
              ? DateTime.fromFormat(
                  chatResponse?.date_created || '',
                  'yyyy-MM-dd HH:mm:ss',
                )
                  .plus({ hour: 8 })
                  .toLocaleString()
              : relativeDateCreated}
          </span>
        )}
      </Flex>
    </div>
  );
};

export default User;
