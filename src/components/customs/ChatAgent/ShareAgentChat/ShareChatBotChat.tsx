/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unsafe-optional-chaining */
// import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
// import { suggestReplyService } from '@/dataServices/bebot/suggestReply';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { Checkbox } from '@/components/ui';
import { agentServices } from '@/dataServices/buboy/agentServices';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { CheckedState } from '@radix-ui/react-checkbox';
import { useQueryClient } from 'react-query';
import AgentShareModule from '../../Agents/AgentShareModule';
import { AnimatedLoader } from '../../AnimatedLoader/AnimatedLoader';
import ShareButton from '../../Chat/ShareButton';
import ChatCard from '../../ChatWithAgent.tsx/ChatCard';
import ChatScrapedLinks from '../../ChatWithAgent.tsx/ChatScrapedLinks';
import { Flex } from '../../Wrappers';
import ChatBar from '../ChatBar';

const ShareChatBotChat = () => {
  const chatRef = useRef<HTMLDivElement | null>(null);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(
    null,
  );
  const [clientHeight, setClientHeight] = useState(0);
  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { fileList, setFileList } = useFileStore();
  const { share } = useMainStore(['share']);
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const { user } = useAuthStore();
  const { setChat, chat, agentDetails, payloads, setPayloads } = useChatStore([
    'setChat',
    'chat',
    'agentDetails',
    'payloads',
    'setPayloads',
  ]);

  const { getShareAgents } = agentServices();
  const { getGuestMessages } = chatThreadService();
  const [isBotTyping, setIsBotTyping] = useState(chat.botIsTyping);

  const [searchParams] = useSearchParams();
  const chatThreadId = searchParams.get('guestChatThreadId');
  const agentid = searchParams.get('agentId');
  const shareId = searchParams.get('share_id');

  const {
    isLoading: agentsLoading,
    isError: agentsError,
    error: agentError,
    data: agents,
  } = getShareAgents({
    share_id: shareId as string,
  });

  const {
    data: messageThread,
    isLoading: getChatHistoryDataLoading,
    fetchNextPage: getChatHistoryNextPage,
    hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
    error: chatHistoryError,
  } = getGuestMessages({
    chat_thread_id: chatThreadId as string,
    limit: 10,
    page: 1,
    sort: 'date-created-desc',
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  const refetchCommercialUrl = async () => {
    await queryClient.invalidateQueries(
      agentsDataMemo[0].agent[0].commercial_url,
    );
  };

  useEffect(() => {
    if (!agentsLoading && !agentsError && agents) {
      refetchCommercialUrl();
    }
  }, [agentsLoading, agentsError, agents]);

  const refetchChatHistory = () => {
    getChatHistoryRefetch();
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

  useEffect(() => {
    setIsBotTyping(chat.botIsTyping);
  }, [chat.botIsTyping]);

  const showUserChatInitial = useMemo(() => {
    return (
      isBotTyping &&
      payloads.message &&
      chat.latestChat?.content !== chat.chatJoinedTextResponse
    );
  }, [
    payloads.message,
    chat.latestChat?.content,
    chat.chatJoinedTextResponse,
    isBotTyping,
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
      agentId: agentid as string,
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
  }, [chatRef, getChatHistoryhasNextPage, chat, messageThreadMemo]);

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
      refetch: refetchChatHistory,
    });
  }, [messageThreadMemo]);

  useEffect(() => {
    if (chatHistoryError || agentError) {
      navigate(AUTH_ROUTES.LOGIN);
    }
  }, [chatHistoryError, agentError]);

  if (agentsLoading || getChatHistoryDataLoading) {
    return (
      <div>
        <div className="absolute top-[10em]">
          <AnimatedLoader
            className="!me-0 text-text-paragraph"
            height={35}
            width={35}
          />
        </div>
      </div>
    );
  }

  return (
    <Flex
      variant="centeredStart"
      className="w-screen bg-input-and-foreground-main h-full gap-4"
    >
      <div className="bg-input-and-foreground-main w-[626px] pb-2 h-[calc(100vh-160px)] border-stroke-card relative border-2 rounded-lg">
        <div
          ref={chatRef}
          onScroll={handleScroll}
          className="h-full w-full mt-2 flex flex-col-reverse bg-red-500/0 items-center justify-start relative overflow-y-auto scrollbar"
          style={{ paddingBottom: `${clientHeight + 128}px` }}
        >
          <div
            className={`w-full relative  ${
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
                                name: agentsDataMemo[0]?.agent[0].agent_name,
                                position: 'left',
                                avatar:
                                  agentsDataMemo[0]?.agent[0].avatar_link!,
                              }}
                              chat={chatData as any}
                              message={chatData.content!}
                              refetch={getChatHistoryRefetch}
                              welcomeMessage={
                                chatData.content ===
                                agentsDataMemo[0]?.agent[0].welcome_message
                              }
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
                              refetch={getChatHistoryRefetch}
                            />
                          )}

                          {scrapedLinks?.length && !isUser ? (
                            <ChatScrapedLinks scrapedLinks={scrapedLinks} />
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
                <Flex variant="centered" className="flex-col gap-2 px-[28px]">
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
                          agentsDataMemo[0]?.agent[0].agent_name ||
                          chat.latestChat?.agent?.agent_name ||
                          chat.activeBot?.agent_name! ||
                          agentDetails?.agent_name!,

                        avatar:
                          agentsDataMemo[0]?.agent[0].avatar_link! ||
                          agentDetails?.avatar!,
                        blink: true,
                      }}
                    />
                  ) : null}
                </Flex>
              </Flex>
            </Flex>
          </div>

          <div className="sticky hidden mx-5 bottom-6 max-w-[550px] w-full">
            {share.isShareMode ? <ShareButton /> : <ChatBar />}
          </div>
        </div>

        <div
          className={` ${
            share.isShareMode
              ? 'absolute w-full'
              : 'absolute w-full bottom-6 px-10'
          }`}
        >
          {share.isShareMode ? (
            <ShareButton />
          ) : (
            <ChatBar setClientHeight={setClientHeight} />
          )}
        </div>
      </div>
      {agentsDataMemo.length > 0 && agentsDataMemo[0].agent.length > 0 && (
        <AgentShareModule
          agentId={agentsDataMemo[0].agent[0]._id}
          avatar={agentsDataMemo[0]?.agent[0].avatar_link!}
          agentName={agentsDataMemo[0].agent[0].agent_name}
          agentDesc={agentsDataMemo[0].agent[0].agent_description}
          agentType={agentsDataMemo[0].agent[0].agent_type}
          shareId={agentsDataMemo[0].agent[0].share_id}
          sharedWith={
            Array.isArray(agentsDataMemo[0]?.agent[0]?.shared_with)
              ? agentsDataMemo[0]?.agent[0]?.shared_with.join(', ')
              : ''
          }
          createdBy={`${agentsDataMemo[0].user.first_name} ${agentsDataMemo[0].user.last_name}`}
          // commercialUrl={agentsDataMemo[0].agent[0].commercial_url}
          userId={agentsDataMemo[0].agent[0].user_id}
          totalLikes={agentsDataMemo[0]?.agent_total_likes}
          totalMission={agentsDataMemo[0]?.agent_total_mission}
          totalShares={agentsDataMemo[0]?.agent_total_share}
          totalViews={agentsDataMemo[0]?.agent_total_view}
          isPublic={agentsDataMemo[0].agent[0].is_public === true}
        />
      )}
    </Flex>
  );
};

export default ShareChatBotChat;
