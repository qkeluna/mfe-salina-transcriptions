/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unsafe-optional-chaining */
import AgentShareModule from '@/components/customs/Agents/AgentShareModule';
import ChatCard from '@/components/customs/ChatWithAgent.tsx/ChatCard';
import ChatScrapedLinks from '@/components/customs/ChatWithAgent.tsx/ChatScrapedLinks';
import { Flex } from '@/components/customs/Wrappers';
import { Button, Checkbox } from '@/components/ui';
import { agentServices } from '@/dataServices/buboy/agentServices';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { IShareNewChatRequestPayload } from '@/lib/typings/IAgentChatThread';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { shareStore } from '@/zustand/stores/shareStore';
import { CheckedState } from '@radix-ui/react-checkbox';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GrAdd, GrLinkNext } from 'react-icons/gr';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Login } from '../auths';

const ShareMessages = () => {
  const chatRef = useRef<HTMLDivElement | null>(null);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(
    null,
  );
  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { fileList, setFileList } = useFileStore();
  const { share, setModalConfig } = useMainStore(['share', 'setModalConfig']);
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const { isNewChatInAgentClicked } = shareStore();
  const { user } = useAuthStore();
  const { setChat, chat, agentDetails, payloads, setPayloads } = useChatStore([
    'setChat',
    'chat',
    'agentDetails',
    'payloads',
    'setPayloads',
  ]);

  const { getShareAgents, getSharedAgentMessages } = agentServices();
  const { shareContinueChat, createChatThread, getChatThread } =
    chatThreadService();
  const [isBotTyping, setIsBotTyping] = useState(chat.botIsTyping);

  const [searchParams] = useSearchParams();
  const chatThreadId = searchParams.get('chatThreadId');
  const agentid = searchParams.get('agentId');
  const shareId = searchParams.get('shareid');

  const { mutateAsync: createChatThreadMutation, isLoading: isNewChatLoading } =
    useMutation(createChatThread);

  const {
    isLoading: agentsLoading,
    isError: agentsError,
    data: agents,
  } = getShareAgents({
    share_id: agentid!,
  });

  const {
    data: messageThread,
    isLoading: getChatHistoryDataLoading,
    fetchNextPage: getChatHistoryNextPage,
    hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
  } = getSharedAgentMessages({
    share_id: shareId!,
    limit: 10,
    page: 1,
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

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

  const { mutateAsync: continueChatMutation, isLoading: isContinueLoading } =
    useMutation(shareContinueChat);

  const processContinueChat = async (payload: IShareNewChatRequestPayload) => {
    const isOwner =
      user?._id === messageThreadMemo[0]?.chat_thread_id[0]?.user_id;

    if (isOwner) {
      navigate(
        `${PUBLIC_ROUTES.AGENTS_SHARE}?agent=${agentsDataMemo[0].agent[0].agent_type}&agentId=${agentsDataMemo[0].agent[0]._id}&share_id=${payload.encrypt_url_hash}&chatThreadId=${messageThreadMemo[0].chat_thread_id[0]._id}`,
      );
    } else {
      const chatThreadResponse = await continueChatMutation({
        encrypt_url_hash: shareId!,
      });
      queryClient.invalidateQueries(['message_thread']);
      navigate(
        `${PUBLIC_ROUTES.AGENTS_SHARE}?agent=${agentsDataMemo[0].agent[0].agent_type}&agentId=${agentsDataMemo[0].agent[0]._id}&share_id=${payload.encrypt_url_hash}&chatThreadId=${chatThreadResponse.shared_chat_thread}`,
      );
    }
  };

  const handleContinueChat = async (payload: IShareNewChatRequestPayload) => {
    try {
      if (!user.is_user_verified) {
        sessionStorage.setItem('continueChatPayload', JSON.stringify(payload));
        setModalConfig({
          modalOpen: true,
          modalChildren: <Login />,
          modalClass: 'w-[min(90%,26rem)] overflow',
        });
      } else {
        processContinueChat(payload);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const processNewChat = async (payload: IShareNewChatRequestPayload) => {
    const createChatresponse = await createChatThreadMutation({
      agent_id: agentsDataMemo[0]?.agent[0]?._id,
    });
    if (createChatresponse.success) {
      const newChatThreadResponse = await getChatThread({
        chat_thread_id: createChatresponse._id,
        sort: 'date-created-desc',
      });
      queryClient.invalidateQueries(['message_thread']);
      navigate(
        `${PUBLIC_ROUTES.AGENTS_SHARE}?agent=${agentsDataMemo[0].agent[0].agent_type}&agentId=${agentsDataMemo[0].agent[0]._id}&share_id=${payload.encrypt_url_hash}&chatThreadId=${newChatThreadResponse.data[0].chat_thread_id[0]._id}`,
      );
    }
  };

  const handleNewChat = async (payload: IShareNewChatRequestPayload) => {
    try {
      if (!user.is_user_verified) {
        setModalConfig({
          modalOpen: true,
          modalChildren: <Login />,
          modalClass: 'w-[min(90%,26rem)] overflow',
        });
      } else {
        processNewChat({ encrypt_url_hash: payload.encrypt_url_hash });
      }
    } catch (error) {
      console.error(error);
    }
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
    const fetchContinueChatPayload = async () => {
      const storedPayload = sessionStorage.getItem('continueChatPayload');
      if (storedPayload) {
        const payload = JSON.parse(storedPayload);
        await processContinueChat({
          encrypt_url_hash: payload.encrypt_url_hash,
        });
        sessionStorage.removeItem('continueChatPayload');
      }
    };
    fetchContinueChatPayload();
  }, [user.is_user_verified, !isNewChatInAgentClicked]);

  useEffect(() => {
    if (isNewChatInAgentClicked) {
      processNewChat({ encrypt_url_hash: agentid! });
    }
  }, [isNewChatInAgentClicked]);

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

  return (
    <div className="h-full w-full bg-white overflow-y-hidden">
      <Flex
        variant="centeredStart"
        className={`w-full h-full gap-4  ${
          !user.is_user_verified ? 'mt-12' : 'mt-10'
        }`}
      >
        <div className="bg-white w-[626px] pb-2 h-[calc(100vh-160px)] border-[#E4E9EF] relative border-2 rounded-lg">
          <div
            ref={chatRef}
            onScroll={handleScroll}
            className="h-full w-full mt-2 flex flex-col bg-red-500/0 items-center justify-start relative overflow-y-auto scrollbar"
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
                                  name: agentsDataMemo[0]?.agent[0].agent_name,
                                  position: 'left',
                                  avatar:
                                    agentsDataMemo[0]?.agent[0].avatar_link,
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
                          </Flex>
                        </Flex>
                      );
                    })
                  ) : payloads.message.length ||
                    chat.chatJoinedTextResponse.length ? null : (
                    <div className="flex justify-center items-center w-full h-full text-gray-600">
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
                            chat.latestChat?.agent?.avatar! ||
                            agentDetails?.avatar_link!,
                          blink: true,
                        }}
                      />
                    ) : null}
                  </Flex>
                </Flex>
              </Flex>
            </div>

            <div className="fixed bottom-24 mx-5 max-w-[560px] w-full justify-center flex space-x-4">
              <Button
                id="continue-chat-button-share"
                loading={isContinueLoading}
                disabled={isContinueLoading}
                variant="default"
                className="w-[400px] duration-300"
                onClick={() =>
                  handleContinueChat({ encrypt_url_hash: agentid! })
                }
              >
                <p className="flex justify-center items-center gap-2">
                  <GrLinkNext />
                  Continue Chat
                </p>
              </Button>
              <Button
                id="new-chat-button-share"
                loading={isNewChatLoading}
                disabled={isNewChatLoading}
                variant="outline"
                className="bg-white"
                onClick={() => handleNewChat({ encrypt_url_hash: agentid! })}
              >
                <p className="flex justify-center items-center gap-2 font-semibold">
                  <GrAdd /> New Chat
                </p>
              </Button>
            </div>
          </div>
        </div>
        <div>
          {agentsDataMemo.length > 0 && agentsDataMemo[0].agent.length > 0 && (
            <AgentShareModule
              agentId={agentsDataMemo[0].agent[0]._id}
              avatar={agentsDataMemo[0].agent[0].avatar_link || ''}
              agentName={agentsDataMemo[0].agent[0].agent_name}
              agentDesc={agentsDataMemo[0].agent[0].agent_description}
              agentType={agentsDataMemo[0].agent[0].agent_type}
              shareId={agentsDataMemo[0].agent[0].share_id}
              sharedWith={
                agentsDataMemo[0].agent[0].shared_with
                  ? agentsDataMemo[0].agent[0].shared_with.join(', ')
                  : ''
              }
              createdBy={agentsDataMemo[0].agent[0].created_by}
              // commercialUrl={agentsDataMemo[0].agent[0].commercial_url}
              userId={agentsDataMemo[0].agent[0].user_id}
              totalLikes={agentsDataMemo[0].agent[0].agent_total_likes}
              totalMission={agentsDataMemo[0].agent[0].agent_total_mission}
              totalShares={agentsDataMemo[0].agent[0].agent_total_share}
              totalViews={agentsDataMemo[0].agent[0].agent_total_view}
              isPublic={agentsDataMemo[0].agent[0].is_public === true}
            />
          )}
        </div>
      </Flex>
    </div>
  );
};

export default ShareMessages;
