import { IChatroomSchema } from '@/lib/typings/IBebotFolder';
import React, { createContext, useContext, useMemo } from 'react';

type ChatroomContextType = {
  chatRoomMemo: IChatroomSchema[]; // Replace 'any' with the specific type if known
  chatRoomRefetch: () => void;
  fetchNextPage: () => void;
  hasNextPage: boolean | undefined;
  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  isRefetching: boolean;
  isFetchingNextPage: boolean;
  isLoadingChatroom: boolean;
  getNextPageNumber: number;
};

const ChatroomContext = createContext<ChatroomContextType | null>(null);

const ChatroomProvider = ({
  children,
  chatRoomMemo,
  sort,
  setSort,
  isLoadingChatroom,
  chatRoomRefetch,
  fetchNextPage,
  hasNextPage,
  isRefetching,
  isFetchingNextPage,
  getNextPageNumber,
}: React.PropsWithChildren & ChatroomContextType) => {
  //   const [searchParams] = useSearchParams();

  //   const fileIdFromParams = searchParams.get('fileId');
  //   const chatRoomIdFromParams = searchParams.get('rid');

  //   const { getInfiniteChatrooms } = bebotChatroomService();

  //   const {
  //     data: chatRoomData,
  //     isLoading: isChatroomsLoading,
  //     // fetchNextPage: chatroomsFetchNextPage,
  //     // hasNextPage: chatroomsHasNextPage,
  //     refetch: chatRoomRefetch,
  //     isError: isErrorChatHistory,
  //   } = getInfiniteChatrooms({
  //     payload: {
  //       //   sort,
  //       file_id: fileIdFromParams || '',
  //       limit: 10,
  //     },
  //     enabled: !!fileIdFromParams && !chatRoomIdFromParams,
  //     // enabled: !!fileIdFromParams && !isBotTyping,
  //   });

  //   const chatRoomMemo = useMemo(() => {
  //     if (chatRoomData) {
  //       return chatRoomData.pages.flatMap((queryPage) => queryPage.data);
  //     }
  //     return [];
  //   }, [chatRoomData]);

  const contextValue = useMemo(
    () => ({
      chatRoomMemo,
      chatRoomRefetch,
      sort,
      setSort,
      isLoadingChatroom,
      fetchNextPage,
      hasNextPage,
      isFetchingNextPage,
      isRefetching,
      getNextPageNumber,
    }),
    [chatRoomMemo],
  );

  return (
    <ChatroomContext.Provider value={contextValue}>
      {children}
    </ChatroomContext.Provider>
  );
};

export default ChatroomProvider;

export const useChatroomProvider = () => {
  const context = useContext(ChatroomContext);
  if (!context) {
    throw new Error('useSessionsContext must be used inside SessionProvider');
  }
  return context;
};
