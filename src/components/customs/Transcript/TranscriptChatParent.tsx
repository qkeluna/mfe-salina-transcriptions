/* eslint-disable no-underscore-dangle */
import { useSearchParams } from 'react-router-dom';
import useGetChatrooms from '@/hooks/useGetChatrooms';
import { useEffect } from 'react';
import TranscriptChat from './TranscriptChat';
import ChatroomProvider from '../Wrappers/ChatroomProvider';

/**
 * Render the chat parent interface, managing chatroom state and interactions.
 * Fetches chatroom data and updates the URL parameters based on the selected chatroom.
 */
const TranscriptChatParent = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

  // Chatroom ID for testing
  // 6715f8ee1738ecccce05c6a8
  // 6715cb6d5e2704920a051a36

  const {
    chatRoomMemo,
    fetchNextPage,
    hasNextPage,
    isLoadingChatroom,
    isRefetching,
    getNextPageNumber,
    refetch: chatRoomRefetch,
    setSort,
    isFetchingNextPage,
    sort,
  } = useGetChatrooms();

  useEffect(() => {
    if (chatRoomMemo.length === 1) {
      setSearchParams((prev) => {
        prev.set('rid', chatRoomMemo[0]?._id);
        return prev;
      });
    }
  }, [chatRoomMemo.length]);

  return (
    <ChatroomProvider
      isLoadingChatroom={isLoadingChatroom}
      chatRoomMemo={chatRoomMemo}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
      chatRoomRefetch={chatRoomRefetch}
      setSort={setSort}
      sort={sort}
      isRefetching={isRefetching}
      isFetchingNextPage={isFetchingNextPage}
      getNextPageNumber={getNextPageNumber}
    >
      <div className="w-full">
        {!chatroomIdFromParams ? (
          // TODO: connect to ChatWithDocumentChatrooms endpoint
          // <ChatWithDocumentChatrooms chatDrawer />
          <div className="bg-red-500 text-white w-full h-screen text-center flex items-center justify-center">
            Connect to ChatWithDocumentChatrooms endpoint
          </div>
        ) : (
          <TranscriptChat />
        )}
      </div>
    </ChatroomProvider>
  );
};

export default TranscriptChatParent;
