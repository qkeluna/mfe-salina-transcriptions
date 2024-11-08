/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unsafe-optional-chaining */
import { Checkbox } from '@/components/ui';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { CheckedState } from '@radix-ui/react-checkbox';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useSearchParams } from 'react-router-dom';
import ContextCleared from '../Chat/ContextCleared';
import ChatCard from '../ChatWithAgent.tsx/ChatCard';
import ChatScrapedLinks from '../ChatWithAgent.tsx/ChatScrapedLinks';
import { Flex } from '../Wrappers';

const ChatEmbed = () => {
  const chatRef = useRef<HTMLDivElement | null>(null);

  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(
    null,
  );

  const scrollToBottom = useScrollToBottom();

  const [searchParams] = useSearchParams();
  // const chatThreadId = searchParams.get('chatThreadId');
  const agentId = searchParams.get('agentId');
  const { threadId } = useAgentListStore(['threadId']);

  const chatThreadId = threadId;

  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const { getMessageThread } = messageThreadService();
  const { share } = useMainStore(['share']);
  const { fileList, setFileList } = useFileStore();
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const { setChat, chat, agentDetails, payloads, setPayloads, setMessageId } =
    useChatStore([
      'setChat',
      'chat',
      'agentDetails',
      'payloads',
      'setPayloads',
      'setMessageId',
    ]);
  const { user } = useAuthStore();

  const { getAgents } = userAgentService();

  const { data: agents } = getAgents({
    initialPayload: { _id: agentId as string },
  });

  const {
    data: messageThread,
    isLoading: getChatHistoryDataLoading,
    fetchNextPage: getChatHistoryNextPage,
    hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
  } = getMessageThread({
    chat_thread_id: chatThreadId as string,
    limit: 10,
    page: 1,
    sort: 'date-created-desc',
  });

  const messageThreadMemo = useMemo(() => {
    if (messageThread) {
      const data = messageThread.pages.flatMap((queryPage) => queryPage.data);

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
  }, [messageThread]);

  useEffect(() => {
    setMessageId(messageThread?.pages[0].data[0]._id!);
  }, [messageThread?.pages[0].data[0]._id]);

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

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

  const isScrollUpFetch = useMemo(() => {
    return (
      messageThreadMemo.length >= 10 &&
      scrollDirection === 'up' &&
      getChatHistoryhasNextPage &&
      !getChatHistoryDataRefetching
    );
  }, [
    messageThreadMemo.length,
    scrollDirection,
    getChatHistoryhasNextPage,
    getChatHistoryDataRefetching,
  ]);

  const showUserChatInitial = useMemo(() => {
    return (
      chat.botIsTyping &&
      payloads.message &&
      chat.latestChat?.content !== chat.chatJoinedTextResponse
    );
  }, [
    payloads.message,
    chat.latestChat?.content,
    chat.chatJoinedTextResponse,
    chat.botIsTyping,
  ]);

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
    setPayloads({
      ...payloads,
      chatThreadId: chatThreadId as string,
      agentId: agentId as string,
    });
  }, []);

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
  }, [
    chatRef,
    getChatHistoryhasNextPage,
    chat,
    messageThreadMemo,
    chat.chatJoinedTextResponse,
  ]);

  useEffect(() => {
    if (chatRef && chatRef.current) {
      scrollToBottom(chatRef);
    }
  }, [chat.chatJoinedTextResponse, payloads.message, chat.botIsTyping]);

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
    if (!messageThreadMemo.length) return;

    const data = messageThread?.pages.flatMap((queryPage) => queryPage.data);
    const lastChat = data?.[0];

    const activeAgent: IAgent = lastChat?.agent as IAgent;
    const chatIsImage = '';

    const doneChat =
      lastChat?.content === chat.chatJoinedTextResponse ||
      chat.latestChat?.content === chat.chatJoinedTextResponse;
    // !!lastChat?.error_message;

    if (doneChat) {
      setFileList([]);
      setPayloads({ ...payloads, message: '' });
    }

    setChat({
      ...chat,
      // latestChat: lastChat,
      activeBot: chatIsImage ? chat.activeBot : activeAgent,
      botIsTyping: chatIsImage ? false : doneChat,
      chatJoinedTextResponse:
        !chatIsImage || doneChat ? '' : chat.chatJoinedTextResponse,
      refetch: getChatHistoryRefetch,
    });
  }, [messageThreadMemo.length]);

  return (
    <div
      ref={chatRef}
      onScroll={handleScroll}
      className="h-full w-full mt-2 flex flex-col-reverse bg-red-500/0 items-center justify-start relative overflow-y-auto scrollbar"
    >
      <div
        className={`w-full pb-[8rem] relative  ${
          messageThreadMemo.length ? '' : 'h-full'
        }`}
      >
        <Flex variant="centered" className="h-full">
          <Flex className="w-full overflow-x-hidden h-full gap-2 flex-col max-w-[600px]">
            {isScrollUpFetch ? (
              <div className="text-center w-full h-[10rem]" ref={topRef}>
                {/* <Spin /> */}
                loading...
              </div>
            ) : null}

            {messageThreadMemo.length ? (
              messageThreadMemo.map((chatData) => {
                const isUser = chatData.role === 'user';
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
                      className="flex-col gap-2 max-w-[550px]"
                    >
                      {chatData.role === 'assistant' && (
                        <ChatCard
                          custom={{
                            name: agentsDataMemo[0]?.agent_name,
                            position: 'left',
                            avatar: agentsDataMemo[0]?.avatar!,
                          }}
                          chat={chatData as any}
                          message={chatData.content!}
                        />
                      )}

                      {chatData.role === 'user' && (
                        <ChatCard
                          custom={{
                            name: ellipseText(user.username, 20),
                            position: 'right',
                          }}
                          chat={chatData as any}
                          message={chatData.content!}
                        />
                      )}

                      {scrapedLinks?.length && !isUser ? (
                        <ChatScrapedLinks scrapedLinks={scrapedLinks} />
                      ) : null}

                      {chatData.is_context_cleared && <ContextCleared />}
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
            <Flex variant="centered" className="flex-col gap-2 px-7">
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
                      agentsDataMemo[0]?.agent_name! ||
                      chat.latestChat?.agent?.agent_name ||
                      chat.activeBot?.agent_name! ||
                      agentDetails?.agent_name!,

                    avatar: agentsDataMemo[0]?.avatar!,
                    blink: true,
                  }}
                />
              ) : null}
            </Flex>
          </Flex>
        </Flex>
      </div>

      {/* <div className="sticky hidden mx-5 bottom-6 max-w-[550px] w-full">
        {share.isShareMode ? <ShareButton /> : <ChatBar />}
      </div> */}
    </div>
  );
};

export default ChatEmbed;
