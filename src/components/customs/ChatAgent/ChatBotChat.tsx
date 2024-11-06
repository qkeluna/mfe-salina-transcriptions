/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-named-as-default */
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
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { Checkbox } from '@/components/ui';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { CheckedState } from '@radix-ui/react-checkbox';
// import { chatThreadService } from '@/dataServices/buboy/chatThread';
// import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
// import { toast } from '@/components/ui/use-toast';
// import { toastLang } from '@/lib/lang/toastLang';
import { ArrowDownHalfTriangle } from '@/assets/icons';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import useChatHooks from '@/hooks/useChatHooks';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import useStreamMessage from '@/hooks/useStreamMessage';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useLogStore } from '@/zustand/stores/logStore';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { useQueryClient } from 'react-query';
import Flex from '../Wrappers/Flex';
import ChatCard from '../ChatWithAgent.tsx/ChatCard';
import ChatBar from './ChatBar';
import ShareButton from '../Chat/ShareButton';
import ChatScrapedLinks from '../ChatWithAgent.tsx/ChatScrapedLinks';
import AgentChatModule from '../Agents/AgentsChatModule';

// import ChatEmbed from './ChatEmbed';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import ContextCleared from '../Chat/ContextCleared';
import UploadCard from '../MyFiles/UploadCard';
import ErrorPage from '../errors/ErrorPage';

const ChatBotChat = () => {
  const queryClient = useQueryClient();
  const chatRef = useRef<HTMLDivElement | null>(null);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(
    null,
  );
  const [clientHeight, setClientHeight] = useState(0);
  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });
  const scrollToBottom = useScrollToBottom();
  const { pathname, state: locationState } = useLocation();
  let mutableState = locationState;
  const navigate = useNavigate();

  const { uploadToApp, resetState: resetUploadState } = useUploadStore();
  const { fileList, setFileList } = useFileStore();
  const { share } = useMainStore(['share']);
  const { selectedChatIds, setSelectedChatIds } = useChatroomStore();
  const { user } = useAuthStore();
  const {
    setChat,
    chat,
    payloads,
    setPayloads,
    agentDetails,
    setMessageId,
    isError,
  } = useChatStore([
    'setChat',
    'chat',
    'payloads',
    'setPayloads',
    'agentDetails',
    'setMessageId',
    'isError',
  ]);
  const {
    chatBotFile,
    setChatBotFile,
    isRefetch,
    setIsRefetch,
    isFileUploading,
    setIsFileUploading,
  } = useChatBotResponseStore();
  const { handlePromptStats } = useChatHooks();
  const { handleShortSummarize } = useStreamMessage();

  const { getAgents } = userAgentService();
  const { getMessageThread } = messageThreadService();
  const { getFileProgress } = uploadProgressService();
  const [isBotTyping, setIsBotTyping] = useState(chat.botIsTyping);
  const { logsParameter } = useLogStore();

  const [searchParams] = useSearchParams();
  const agentId = searchParams.get('agentId');
  const chatThreadId = searchParams.get('chatThreadId');
  const shareId = searchParams.get('share_id');
  const { threadId } = useAgentListStore(['threadId']);

  const thread = chatThreadId || threadId;

  const {
    data: progressData,
    // isError: progressError,
    // error: progressError,
  } = getFileProgress(chatBotFile.currentFileId, isRefetch);

  const {
    data: messageThread,
    isLoading: getChatHistoryDataLoading,
    fetchNextPage: getChatHistoryNextPage,
    hasNextPage: getChatHistoryhasNextPage,
    refetch: getChatHistoryRefetch,
    isRefetching: getChatHistoryDataRefetching,
    error: chatHistoryError,
  } = getMessageThread({
    chat_thread_id: thread as string,
    limit: 10,
    page: 1,
    sort: 'date-created-desc',
  });

  // const isFromSharedMessages =
  //   user?._id === messageThread?.pages[0].data[0].chat_thread_id[0]?.user_id;

  const {
    isLoading: agentsLoading,
    isError: agentsError,
    error: agentError,
    data: agents,
  } = getAgents({
    initialPayload: {
      _id: agentId as string,
      ...(!shareId && { user_id: user?._id }),
    },
    enabled: !!agentId,
    retry: 0,
  });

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
      (chat.botIsTyping &&
        payloads.message &&
        chat.latestChat?.content !== chat.chatJoinedTextResponse) ||
      chatBotFile.isSummarizing === true
    );
  }, [
    payloads.message,
    chat.botIsTyping,
    chat.latestChat?.content,
    chat.chatJoinedTextResponse,
    chatBotFile.isSummarizing,
  ]);

  useEffect(() => {
    setPayloads({
      ...payloads,
      chatThreadId: thread,
      agentId: agentId as string,
    });
  }, [thread, agentId]);

  useEffect(() => {
    setIsBotTyping(chat.botIsTyping);
  }, [chat.botIsTyping]);

  useEffect(() => {
    setMessageId(messageThread?.pages[0].data[0]?._id!);
  }, [messageThread?.pages[0].data[0]?._id]);

  useEffect(() => {
    if (!chatRef?.current && !chat.botIsTyping && getChatHistoryDataLoading)
      return;
    if (chat.requestIsFeedback) return;
    const chatContainer = chatRef?.current;

    const chatContainerHeight = chatContainer?.scrollHeight;

    if (chat.isScrollRefetch) return;

    if (chat.chatJoinedTextResponse !== '' && chat.botIsTyping) return;

    chatContainer?.scrollTo({
      top: chatContainerHeight,
      behavior: 'smooth',
    });
  }, [
    chatRef,
    getChatHistoryhasNextPage,
    chat,
    messageThreadMemo,
    payloads.message,
  ]);

  useEffect(() => {
    if (chatRef && chatRef.current) {
      if (
        uploadToApp.UploadedFiles.length !== 0 ||
        isBotTyping ||
        chatBotFile.isDoneUpload === true
      ) {
        scrollToBottom(chatRef);
      }
    }
  }, [uploadToApp.UploadedFiles.length, isBotTyping, chatBotFile.isDoneUpload]);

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
  }, [messageThreadMemo, chatThreadId]);

  useEffect(() => {
    if (
      progressData &&
      progressData.data === 100 &&
      progressData.status === 'Done' &&
      isRefetch
    ) {
      setChatBotFile({
        isDoneUpload: true,
        isSummarizing: true,
      });
      setFileList([]);
      resetUploadState();
      setChat({ ...chat, isFetching: true });
      handleShortSummarize(
        {
          agent_id: agentId as string,
          chat_thread_id: chatThreadId!,
          file_id: chatBotFile.currentFileId,
          user_id: user?._id,
          access_token: user?.token,
          remaining_tokens: payloads.remaining_tokens,
          model: 'gpt-4o',
          timezone: logsParameter?.timezone,
        },
        {
          onProgress: (joinedText: string) => {
            const data = joinedText.replace(/"data": \[(.*?)\][\s\S]*/g, '');
            setChat({
              ...chat,
              chatJoinedTextResponse: data,
              botIsTyping: true,
            });
            setChatBotFile({
              isDoneUpload: false,
              isSummarizing: true,
            });
          },
          onDoneProgress: async () => {
            const response = await getChatHistoryRefetch();
            if (response.data) {
              const historyData = response.data.pages.flatMap(
                (queryPage) => queryPage.data,
              );

              if (historyData.length > 0) {
                setChat({ ...chat, botIsTyping: false });
                setChatBotFile({ isSummarizing: false });
                handlePromptStats(agentId as string);
                setIsFileUploading(false);
              }
            }
          },
          onError: () => {
            setChat({
              ...chat,
              chatJoinedTextResponse: '',
              botIsTyping: false,
            });
            setChatBotFile({ currentFileId: '' });
            setIsRefetch(false);
          },
        },
      );
      setIsRefetch(false);
    }
  }, [progressData, chatBotFile, chat, isRefetch, messageThread]);

  if (agentsError || agentError || chatHistoryError || isError) {
    return <ErrorPage />;
  }

  if (getChatHistoryDataLoading || agentsLoading) {
    return (
      <div>
        <div
          className={`${
            !pathname.includes('/shared') &&
            'bg-input-and-foreground-main absolute -top-10 left-0 w-full h-16'
          }`}
        />
        <div className="absolute top-[15em]">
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
    <>
      {pathname.includes('/agents') && (
        <div className="flex items-center w-full gap-3 px-4">
          <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex items-center gap-4 text-lg font-semibold flex-nowrap ">
              <BreadcrumbItem className="min-w-0 gap-4">
                {mutableState?.prevPath ? (
                  <>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        id="toggle-menu-button-chatbot"
                        className="flex items-center gap-1 p-1 bg-gray-200 rounded-full"
                      >
                        <BreadcrumbEllipsis className="w-4 h-4 text-textPrimary-400" />
                        <span className="sr-only">Toggle menu</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-24 min-w-0"
                      >
                        <DropdownMenuItem
                          id="my-agents-item-chatbot"
                          className="flex justify-center p-0 cursor-pointer"
                          onClick={() => {
                            navigate(`${MAIN_ROUTES.AGENTS.MY_AGENTS}`);
                          }}
                        >
                          My Agents
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <BreadcrumbSeparator>
                      <SlashIcon className="text-textPrimary-500" />
                    </BreadcrumbSeparator>
                    <BreadcrumbItem className="min-w-0">
                      <BreadcrumbLink
                        className="w-full truncate cursor-pointer hover:underline text-textPrimary-500"
                        onClick={() => {
                          if (mutableState?.prevPath) {
                            navigate(mutableState?.prevPath);
                          }
                          mutableState = '';
                        }}
                      >
                        {ellipseText(mutableState?.prevPathName, 15)}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                ) : (
                  <BreadcrumbLink
                    className="cursor-pointer hover:underline text-textPrimary-500"
                    onClick={() => navigate(`${MAIN_ROUTES.AGENTS.MY_AGENTS}`)}
                  >
                    My Agents
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>

              <BreadcrumbSeparator>
                <SlashIcon className="text-textPrimary-500" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink className="cursor-default text-nowrap hover:underline text-text-paragraph">
                  {ellipseText(agentsDataMemo[0]?.agent_name, 50)}
                </BreadcrumbLink>
                {user._id === agentsDataMemo[0]?.user_id && (
                  <BreadcrumbLink>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        id="toggle-menu-chatbot"
                        className="flex items-center gap-1 p-1 duration-300 rounded-full hover:bg-gray-200"
                      >
                        <ArrowDownHalfTriangle className="w-4 h-4 text-textPrimary-400" />
                        <span className="sr-only">Toggle menu</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-24 min-w-0"
                      >
                        <DropdownMenuItem
                          id="edit-agent-item-chatbot"
                          className="flex justify-center p-0 cursor-pointer"
                          onClick={() => {
                            window.location.href = `${MAIN_ROUTES.AGENTS.VIEW_CHAT_BOT}?agent=${agentId}&thread=${chatThreadId}`;
                          }}
                        >
                          Edit Agent
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      )}
      <Flex
        variant="centeredStart"
        className={cn(
          'w-full h-full gap-4 px-4 bg-input-and-foreground-main',
          pathname.includes('/shared') && 'mt-10',
        )}
      >
        <div className="bg-input-and-foreground-main w-[626px] pb-2 h-[calc(100vh-160px)] border-stroke-card relative border-2 rounded-lg">
          <div
            ref={chatRef}
            onScroll={handleScroll}
            className="relative flex flex-col-reverse items-center justify-start w-full h-full pl-2 mt-2 overflow-y-auto bg-red-500/0 scrollbar"
            style={{ paddingBottom: `${clientHeight + 158}px` }}
          >
            <div
              className={`w-full relative  ${
                messageThreadMemo.length ? '' : 'h-full'
              }`}
            >
              <Flex variant="centered" className="h-full">
                <Flex className="flex-col w-full h-full overflow-x-hidden mx-9">
                  {isScrollUpFetch ? (
                    <div className="text-center w-full h-[10rem]" ref={topRef}>
                      {/* <Spin /> */}
                      <Skeleton className="w-full h-3" />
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
                            className="flex-col w-full"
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
                                refetch={getChatHistoryRefetch}
                                welcomeMessage={
                                  chatData.content ===
                                  agentsDataMemo[0]?.welcome_message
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

                            {chatData.is_context_cleared && <ContextCleared />}
                          </Flex>
                        </Flex>
                      );
                    })
                  ) : payloads.message.length ||
                    chat.chatJoinedTextResponse.length ? null : (
                    <div className="flex items-center justify-center w-full h-full text-gray-400">
                      No messages, start chatting
                    </div>
                  )}
                  <Flex variant="centered" className="flex-col gap-2">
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

                  {uploadToApp.UploadedFiles &&
                    uploadToApp.UploadedFiles.length !== 0 && (
                      <div className="items-end self-end w-[380px]">
                        {uploadToApp.UploadedFiles.map((item) => {
                          return (
                            <UploadCard
                              callBackFunc={async ({ clearUpload }) => {
                                await getChatHistoryRefetch();
                                queryClient.invalidateQueries({
                                  queryKey: ['chat_thread_files'],
                                });
                                clearUpload();
                              }}
                              isInAgents
                              uploadFrom="chatAgent"
                              key={item.title}
                              upload={item}
                              currentChatRoomId={chatThreadId!}
                            />
                          );
                        })}
                      </div>
                    )}
                </Flex>
              </Flex>
            </div>
          </div>

          <div
            className={` ${
              share.isShareMode
                ? 'absolute w-full '
                : 'absolute w-full bottom-6 px-10'
            }`}
          >
            {share.isShareMode ? (
              <ShareButton />
            ) : (
              <ChatBar
                refetch={getChatHistoryRefetch}
                setClientHeight={setClientHeight}
                progressLoading={isFileUploading}
              />
            )}
          </div>
        </div>
        <AgentChatModule
          agents={agentsDataMemo}
          isAgentsLoading={agentsLoading}
        />
      </Flex>
    </>
  );
};

export default ChatBotChat;
