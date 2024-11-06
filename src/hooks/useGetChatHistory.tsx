/* eslint-disable no-underscore-dangle */
import { useGetChatHistory as getHistoryService } from '@/dataServices/salina';
import { redirectToHome } from '@/lib/helpers/stringHelpers';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';

export const useGetChatHistory = () => {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get('roomId') || '';
  const { mutateAsync: retrieveChatHistory } = useMutation(getHistoryService);
  const [chatHistory, setChatHistory] = useState<any>([]);

  const getChatHistory = async () => {
    if (!roomId) return;

    const payload = {
      chat_room_id: roomId,
      page: 1,
    };

    try {
      const response: any = await retrieveChatHistory(payload);
      const { data } = response;

      const chats = data?.map((chat: any) => {
        if (chat.role === 'user') {
          return {
            chat: chat.content,
            type: 'user',
          };
        }
        return {
          chat: chat.content,
          suggestedReplies: chat.suggested_replies,
          type: 'Assistant',
          feedback: chat.feedback,
          chat_id: chat._id,
        };
      });

      chats?.reverse();
      setChatHistory(chats);
    } catch (error) {
      console.error(error);

      redirectToHome();
    }
  };

  return {
    getChatHistory,
    chatHistory,
  };
};
