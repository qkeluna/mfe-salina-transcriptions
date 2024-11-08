/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unsafe-optional-chaining */
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
// import { suggestReplyService } from '@/dataServices/bebot/suggestReply';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
// import { useAuthStore } from '@/zustand/stores/authStore';
import { Checkbox } from '@/components/ui';
import useChatHooks from '@/hooks/useChatHooks';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { IChat } from '@/lib/typings/IBebotChatHistory';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { CheckedState } from '@radix-ui/react-checkbox';
import { useInView } from 'react-intersection-observer';
import ChatHeader from '../Chat/ChatHeader';
import ShareButton from '../Chat/ShareButton';
import Flex from '../Wrappers/Flex';
import ChatAgentTransition from './ChatAgentTransition';
import ChatBar from './ChatBar';
import ChatCard from './ChatCard';
import ChatScrapedLinks from './ChatScrapedLinks';
import ChatSuggestedReply from './ChatSuggestedReply';

const Chat = () => {
  const chatRef = useRef<HTMLDivElement | null>(null);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(
    null,
  );
  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });
  const [searchParams] = useSearchParams();
  const chatRoomId = searchParams.get('chatRoomId');

  const { fileList, setFileList } = useFileStore();
  const { share } = useMainStore(['share']);
  const { isSuggestReply, selectedChatIds, setSelectedChatIds } =
    useChatroomStore();
  const { user } = useAuthStore();
  const { setChat, chat, agentDetails, payloads, setPayloads } = useChatStore([
    'setChat',
    'chat',
    'agentDetails',
    'payloads',
    'setPayloads',
  ]);

  const { handleSuggestReply, handleSendMessage } = useChatHooks();

  const { getChatHistory } = chatHistoryService();

  const {
    data: infiniteQueryData,
    isLoading: getChatHistoryDataLoading,
    fetchNextPage: getChatHistoryNextPage,
    hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
  } = getChatHistory({
    payload: {
      chat_room_id: chatRoomId!,
      limit: 10,
      page: 1,
    },
  });

  const refetchChatHistory = () => {
    getChatHistoryRefetch();
  };

  const onClickSuggestedReply = (reply: string) => {
    const payload = {
      message: reply,
      is_ai_search: payloads.is_ai_search,
      selected_focus: payloads.selected_focus,
    };

    handleSendMessage(payload);
  };

  const handleCheckShare = (checked: CheckedState, chatData: any) => {
    if (checked) {
      if (selectedChatIds) {
        setSelectedChatIds([...selectedChatIds, chatData?._id!]);
      } else {
        setSelectedChatIds([chatData?._id!]);
      }
    } else if (selectedChatIds && !checked) {
      const filteredArray = selectedChatIds.filter(
        (item) => item !== chatData?._id,
      );
      setSelectedChatIds(filteredArray);
    } else {
      setSelectedChatIds([]);
    }
  };

  const handleScroll: React.UIEventHandler<HTMLDivElement> | undefined = (
    e: any,
  ) => {
    if (!chatRef.current) return;
    const target = e;
    if (!target) return;

    const currentScrollY = e.target?.scrollTop;
    if (
      currentScrollY <
      e?.target?.scrollHeight - (e.target?.clientHeight + 300)
    ) {
      // setShowGoDown(false);
    } else {
      // setShowGoDown(true);
    }

    // Do something based on the scroll direction (currentScrollY)
    if (currentScrollY > 0) {
      // Scrolling down
      setScrollDirection('down');
    } else {
      // Scrolling up or at the top
      setScrollDirection('up');
    }
  };

  const getChatHistoryData = useMemo(() => {
    if (infiniteQueryData) {
      const data = infiniteQueryData.pages.flatMap(
        (queryPage) => queryPage.data,
      );

      return data
        ?.map((chatHistory, index) => {
          return {
            ...chatHistory,
            index,
          };
        })
        .sort((a, b) => {
          const dateComparison =
            new Date(a.date_created).getTime() -
            new Date(b.date_created).getTime();

          if (dateComparison === 0) {
            return b.index - a.index;
          }

          return dateComparison;
        });
    }
    return [];
  }, [infiniteQueryData]);

  const isScrollUpFetch = useMemo(() => {
    return (
      getChatHistoryData.length >= 10 &&
      scrollDirection === 'up' &&
      getChatHistoryhasNextPage &&
      !getChatHistoryDataRefetching
    );
  }, [
    getChatHistoryData.length,
    scrollDirection,
    getChatHistoryhasNextPage,
    getChatHistoryDataRefetching,
  ]);

  const showUserChatInitial = useMemo(() => {
    return (
      payloads.message &&
      chat.latestChat?.content !== chat.chatJoinedTextResponse
    );
  }, [payloads.message, chat.latestChat?.content, chat.chatJoinedTextResponse]);

  const showAgentChatInitial = useMemo(() => {
    return (
      chat.botIsTyping &&
      payloads.message &&
      chat.latestChat?.content !== chat.chatJoinedTextResponse
    );
  }, [
    payloads.message,
    chat.botIsTyping,
    chat.latestChat?.content,
    chat.chatJoinedTextResponse,
  ]);

  useEffect(() => {
    if (!chatRef?.current && !chat.botIsTyping && getChatHistoryDataLoading)
      return;
    if (chat.requestIsFeedback) return;
    const chatContainer = chatRef?.current;

    const chatContainerHeight = chatContainer?.scrollHeight;

    if (chat.isScrollRefetch) return;

    chatContainer?.scrollTo({
      top: chatContainerHeight,
    });
  }, [chatRef, getChatHistoryhasNextPage, chat, getChatHistoryData]);

  useEffect(() => {
    if (topInview && chatRef) {
      if (getChatHistoryhasNextPage && chatRef.current) {
        // Add null check here
        // Store the current scroll position
        const currentScrollPosition = chatRef.current.scrollTop + 10;

        // Fetch the next page of chats
        getChatHistoryNextPage();
        setChat({
          ...chat,
          isScrollRefetch: true,
        });

        setTimeout(() => {
          if (chatRef.current) {
            // Add null check here
            chatRef.current.scrollTo({
              top: currentScrollPosition,
            });
          }
        }, 0);
      }
    }
  }, [topInview, chatRef, getChatHistoryhasNextPage, chat.isScrollRefetch]);

  useEffect(() => {
    if (!getChatHistoryData.length) return;

    const data = infiniteQueryData?.pages.flatMap(
      (queryPage) => queryPage.data,
    );
    const lastChat = data?.[0];

    if (!lastChat?.suggested_replies.length && isSuggestReply && lastChat) {
      const payload = {
        chat_id: lastChat._id,
        content: lastChat.content,
        remaining_tokens: 100000,
        user_id: user._id,
      };
      handleSuggestReply(payload, refetchChatHistory);
    }
  }, [isSuggestReply, infiniteQueryData]);

  useEffect(() => {
    if (!getChatHistoryData.length) return;

    const data = infiniteQueryData?.pages.flatMap(
      (queryPage) => queryPage.data,
    );
    const lastChat = data?.[0];

    const activeAgent: IAgent = lastChat?.agent;
    const chatIsImage = lastChat?.image_url;

    const doneChat =
      lastChat?.content === chat.chatJoinedTextResponse ||
      chat.latestChat?.content === chat.chatJoinedTextResponse ||
      !!lastChat?.error_message;
    // console.log(doneChat);

    // if (lastChat?.error_message) {
    //   setChat({
    //     ...chat,
    //     botIsTyping: false,
    //     chatJoinedTextResponse: '',
    //     refetch: refetchChatHistory,
    //   });
    //   // eslint-disable-next-line consistent-return
    //   return;
    // }

    if (doneChat) {
      setFileList([]);
      setPayloads({ ...payloads, message: '' });
    }

    setChat({
      ...chat,
      latestChat: lastChat,
      activeBot: chatIsImage ? chat.activeBot : activeAgent,
      botIsTyping: chatIsImage ? false : doneChat,
      chatJoinedTextResponse:
        !chatIsImage || doneChat ? '' : chat.chatJoinedTextResponse,
      refetch: refetchChatHistory,
    });
  }, [getChatHistoryData, isSuggestReply]);

  return (
    <div
      ref={chatRef}
      onScroll={handleScroll}
      className="bg-white w-full h-[calc(100vh-146px)] flex flex-col items-center justify-start relative rounded-lg overflow-y-auto scrollbar"
    >
      <div className="sticky top-0 w-full z-[1]">
        <ChatHeader
          isLoading={getChatHistoryDataLoading || !getChatHistoryData.length}
        />
      </div>

      <div
        className={`w-full pb-[150px] relative ${
          getChatHistoryData.length ? '' : 'h-full'
        }`}
      >
        <Flex variant="centered" className="h-full relative">
          <Flex className="w-full h-full gap-2 flex-col min-h-[300px] max-w-[600px]">
            {isScrollUpFetch ? (
              <div className="text-center w-full" ref={topRef}>
                {/* <Spin /> */}
                loading...
              </div>
            ) : null}

            {getChatHistoryData.length ? (
              getChatHistoryData.map((chatData: IChat) => {
                const isUser = chatData.role === 'user';
                const suggestedReplies = chatData.suggested_replies;
                const joined =
                  chatData.agent_name?.[1] && chatData.agent_name?.[1].length
                    ? (chatData.agent_name?.[1] as string)
                    : 'assistant';
                const left =
                  (chatData.agent_name?.[0]?.length || 0) > 0
                    ? (chatData.agent_name?.[0]! as string)
                    : 'assistant';
                const scrapedLinks = chatData.scraped_links || [];

                return (
                  <Flex
                    key={`chatcard-container-${chatData._id}`}
                    variant="centered"
                    className="gap-2"
                  >
                    {share.isShareMode && (
                      <Checkbox
                        className="mt-2"
                        onCheckedChange={(checked) =>
                          handleCheckShare(checked, chatData)
                        }
                      />
                    )}
                    <Flex
                      key={chatData._id}
                      variant="centered"
                      className="flex-col gap-2 max-w-[600px]"
                    >
                      <ChatCard chat={chatData!} message={chatData.content} />

                      {!isUser &&
                      ((isSuggestReply && suggestedReplies.length) ||
                        scrapedLinks.length) ? (
                        <hr className="w-full" />
                      ) : null}

                      {scrapedLinks?.length && !isUser ? (
                        <ChatScrapedLinks scrapedLinks={scrapedLinks} />
                      ) : null}

                      {suggestedReplies &&
                        suggestedReplies.length > 0 &&
                        isSuggestReply && (
                          <ChatSuggestedReply
                            onClick={onClickSuggestedReply}
                            suggestedReplies={suggestedReplies}
                          />
                        )}

                      {chatData.is_agent_selected ? (
                        <ChatAgentTransition left={left} joined={joined} />
                      ) : null}
                    </Flex>
                  </Flex>
                );
              })
            ) : payloads.message.length ||
              chat.chatJoinedTextResponse.length ? null : (
              <div className="flex justify-center items-center w-full h-full text-gray-400">
                No messages, start chatting
              </div>
            )}
            {showUserChatInitial ? (
              <ChatCard
                message={payloads.message}
                custom={{
                  position: 'right',
                  name: ellipseText(user.username, 20),
                  file: fileList?.[0],
                }}
              />
            ) : null}

            {showAgentChatInitial ? (
              <ChatCard
                message={chat.chatJoinedTextResponse}
                custom={{
                  position: 'left',
                  name:
                    chat.latestChat?.agent?.agent_name ||
                    chat.activeBot?.agent_name! ||
                    agentDetails?.agent_name!,
                  avatar:
                    chat.latestChat?.agent?.avatar! || agentDetails?.avatar!,
                  blink: true,
                }}
              />
            ) : null}
          </Flex>
        </Flex>
      </div>

      <div className=" lg:fixed sticky mx-5 bottom-12 max-w-[600px] w-full">
        {share.isShareMode ? <ShareButton /> : <ChatBar />}
      </div>
    </div>
  );
};

export default Chat;
