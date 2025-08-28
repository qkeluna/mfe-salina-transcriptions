/* eslint-disable no-underscore-dangle */
import ChatroomProvider from '@/components/customs/Wrappers/ChatroomProvider';
import useGetChatrooms from '@/hooks/useGetChatrooms';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ChatWithDocumentChatrooms from './ChatWithDocumentChatrooms';
import TranscriptChat from './TranscriptChat';

/**
 * Render the chat parent interface, managing chatroom state and interactions.
 * Fetches chatroom data and updates the URL parameters based on the selected chatroom.
 */
const TranscriptChatParent = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');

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

  const { videoDetails, setShowChatroom } = transcribeStore([
    'videoDetails',
    'setShowChatroom',
  ]);

  useEffect(() => {
    if (chatRoomMemo.length === 1) {
      setSearchParams((prev) => {
        prev.set('rid', chatRoomMemo[0]?._id);
        return prev;
      });
    }
  }, [chatRoomMemo.length]);

  useEffect(() => {
    const handleCloseChatDrawer = () => {
      setShowChatroom(false);
      setSearchParams((prev) => {
        prev.delete('rid');
        return prev;
      });
    };

    window.addEventListener('closeChatDrawer', handleCloseChatDrawer);

    return () => {
      window.removeEventListener('closeChatDrawer', handleCloseChatDrawer);
    };
  }, [setSearchParams]);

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
          <ChatWithDocumentChatrooms
            chatDrawer
            fileName={videoDetails?.transcription_name!}
          />
        ) : (
          <TranscriptChat />
        )}
      </div>
    </ChatroomProvider>
  );
};

export default TranscriptChatParent;
