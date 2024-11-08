/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import {
  DeleteOutlined,
  InfoCircleFilled,
  ShareAltOutlined,
  TagOutlined,
} from '@/assets/icons';
import AgentBotChat from '@/components/customs/Agents/AgentBotChat';
import AgentUserChat from '@/components/customs/Agents/AgentUserChat';
import CreatePersonaModalContent from '@/components/customs/Agents/MyAgents/CreatePersonaModalContent';
import TagsModalContent from '@/components/customs/Agents/MyAgents/TagsModalContent';
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import Prompt from '@/components/customs/HoverCardContents/Prompt';
import CustomTextArea from '@/components/customs/SearchBar/CustomTextarea';
import Heading from '@/components/customs/Typography/Heading';
import { Button, Input, Label } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
// import { agentIconService } from '@/dataServices/buboy/agentIcons';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { useAgentPersonaService } from '@/dataServices/buboy/persona';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { createAgentsLang, myAgentsLang } from '@/lib/lang/agentLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IChatThreadCreateResponsePayload,
  IMessages,
} from '@/lib/typings/IAgentChatThread';
// import { IAgentIcon } from '@/lib/typings/IAgentIcon';
import defaultAvatar from '@/assets/defaultAvatar.png';
import ContextCleared from '@/components/customs/Chat/ContextCleared';
import ErrorPage from '@/components/customs/errors/ErrorPage';
import { Flex } from '@/components/customs/Wrappers';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Separator } from '@/components/ui/separator';
import { agentServices } from '@/dataServices/buboy/agentServices';
import { copyText } from '@/lib/helpers/copyText';
import { IShareAgentRequestPayload } from '@/lib/typings/IAgentShare';
import {
  ICreateAgentRequestPayload,
  ICreateAgentResponsePayload,
  IPersona,
} from '@/lib/typings/ICreateAgent';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { BUBOY } from '@/shared/endpoints/endpoints';
import '@/styles/scrollbar.css';
import { useAgentStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotBuilderStore } from '@/zustand/stores/chatBotBuilderStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { PlusIcon } from '@radix-ui/react-icons';
import { Edit3 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, FieldValues, useForm } from 'react-hook-form';
import { AiOutlineDelete } from 'react-icons/ai';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';

// const getRandomIconString = (iconsDataMemo: IAgentIcon[] | undefined) => {
//   if (!iconsDataMemo || iconsDataMemo.length === 0) {
//     return undefined;
//   }
//   const randomIndex = Math.floor(Math.random() * iconsDataMemo.length);
//   const randomItem = iconsDataMemo[randomIndex];

//   return randomItem || undefined;
// };

const CreateChatBot = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const xhr = new XMLHttpRequest();

  const [searchParams] = useSearchParams();

  const agentId = searchParams.get('agent');
  const threadId = searchParams.get('thread');

  const chatRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();

  const { getAgents, createAgent, updateAgent, deleteAgent } =
    userAgentService();
  const { getAllPersona, deletePersona } = useAgentPersonaService();
  // const { getIcons } = agentIconService();
  const { createChatThread } = chatThreadService();
  const { getMessageThread } = messageThreadService();
  const { shareAgents } = agentServices();
  // const { sendSuggestedReplies } = suggestedReplyService();
  const [isPublic, setIsPublic] = useState('public');
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSelectOpen, setIsSelectOpen] = useState(true);
  const [clientHeight, setClientHeight] = useState(0);
  const {
    isChatBotBuilderCreated,
    setChatBotBuilderCreated,
    isCreateClicked,
    setIsCreateClicked,
    isError,
    setIsError,
  } = useChatBotBuilderStore();

  const { setMessageId } = useChatStore(['setMessageId']);

  const { mutateAsync: createAgentMutation, isLoading: createAgentLoading } =
    useMutation(createAgent);
  const { mutateAsync: createChatThreadMutation } =
    useMutation(createChatThread);
  const { mutateAsync: updateAgentMutation, isLoading: updateAgentLoading } =
    useMutation(updateAgent);
  const { mutateAsync: deleteAgentMutation, isLoading: isDeleteLoading } =
    useMutation(deleteAgent);
  const {
    mutateAsync: deletePersonaMutation,
    isLoading: deletePersonaLoading,
  } = useMutation(deletePersona);
  // const { mutateAsync: sendFollowUp } = useMutation(sendSuggestedReplies);

  const { currentChatThread, setCurrentChatThread } = useAgentStore([
    'currentChatThread',
    'setCurrentChatThread',
  ]);
  const { user } = useAuthStore();

  const [agentStatus, setAgentStatus] = useState('');

  const { data: agentPersonaData, refetch: refetchAgent } = getAllPersona({
    limit: 100,
  });

  const shouldFetchAgents =
    agentId !== null && agentStatus !== 'Success' && !isError;

  const {
    data: agentData,
    refetch: refetchAgents,
    error: agentError,
    isError: agentIsError,
    isLoading: agentIsLoading,
  } = getAgents({
    initialPayload: {
      _id: agentId !== null ? agentId : undefined,
      user_id: user ? user._id : undefined,
    },
    retry: 0,
    refetch: shouldFetchAgents,
  });

  // const { data: iconsData } = getIcons();
  const {
    data: messageThread,
    isLoading,
    fetchNextPage,
    hasNextPage,
    refetch: get,
    error: messageThreadError,
  } = getMessageThread(
    {
      chat_thread_id: currentChatThread,
      page: 1,
      limit: 10,
      sort: 'date-created-desc',
    },
    0,
  );

  const { ref: topRef, inView: topInview } = useInView({
    threshold: 0,
  });

  // const iconsDataMemo = useMemo(
  //   () => iconsData?.data as IAgentIcon[],
  //   [iconsData?.data],
  // );

  const agentDataMemo = useMemo(() => {
    if (agentData) {
      return agentData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [agentData]);

  const messageThreadMemo = useMemo(() => {
    if (messageThread) {
      return messageThread.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [messageThread]);

  useEffect(() => {
    setMessageId(messageThread?.pages[0].data[0]?._id!);
  }, [messageThread?.pages[0].data[0]?._id]);

  const chatData = [...messageThreadMemo].reverse();

  const [isEditPersona, setIsEditPersona] = useState(false);

  const [autoGenerate, setAutoGenerate] = useState(true);
  // const [model, setModel] = useState('gpt-3.5-turbo-16k');
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [botResponse, setBotResponse] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [currentPersona, setCurrentPersona] = useState<IPersona>();
  const [openDeletePersona, setOpenDeletePersona] = useState(false);
  const [currentWordCount, setCurrentWordCount] = useState(0);

  // const [suggestReplyLoading, setSuggestReplyLoading] = useState(false);

  const [messages, setMessages] = useState<IMessages[]>(chatData || []);

  const { setModalConfig, closeModal } = useMainStore([
    'setModalConfig',
    'closeModal',
  ]);
  const [isSharing, setIsSharing] = useState(false);

  const handleShareButtonClick = async (payload: IShareAgentRequestPayload) => {
    setIsSharing(true);
    try {
      const response = await shareAgents({
        share_id: agentDataMemo[0].share_id,
      });

      if (response.success) {
        const url = `${window.location.origin}/shared?agent=${payload.agent_type}&agentId=${response.data[0].agent[0]._id}&share_id=${response.data[0].share_id}`;
        copyText(url, 'Agent Link Copied!');
        // setShareLink(url);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSharing(false);
    }
  };

  // const getRandomIconString = () => {
  //   if (!iconsDataMemo || iconsDataMemo.length === 0) {
  //     return undefined;
  //   }
  //   const randomIndex = Math.floor(Math.random() * iconsDataMemo.length);
  //   const randomItem = iconsDataMemo[randomIndex];

  //   return randomItem || undefined;
  // };

  // const [randomStringIcon, setRandomStringIcon] = useState<
  //   IAgentIcon | undefined
  // >(undefined);

  // useEffect(() => {
  //   if (iconsDataMemo) {
  //     const randomIcon = getRandomIconString(iconsDataMemo);
  //     setRandomStringIcon(randomIcon);
  //   }
  // }, [iconsDataMemo]);

  // Use the getRandomIconString function to get a random string

  const {
    handleSubmit,
    control,
    getValues,
    formState: { errors, isDirty, dirtyFields },
    reset,
    trigger,
    watch,
  } = useForm({
    defaultValues: {
      prompt: '',
      persona_id: '',
      welcome_message: '',
      agent_name: '',
      agent_description: '',
      is_public: 'private',
      is_clonable: false,
      model: 'gpt-4',
    },
  });

  const watchFields = watch(['prompt', 'persona_id']);

  const onSubmit = (data: FieldValues) => {
    // Handle form submission
    setIsCreateClicked(true);
    const createPayload: ICreateAgentRequestPayload = {
      model: data.model,
      prompt: data.prompt,
      persona_id: data.persona_id,
      welcome_message: data.welcome_message,
      agent_name: autoGenerate && !isEditMode ? '' : data.agent_name,
      agent_description:
        autoGenerate && !isEditMode ? '' : data.agent_description,
      default_agent: false,
      is_public: data.is_public === 'public',
      is_clonable: data.is_clonable,
      auto_generate: autoGenerate && !isEditMode,
      avatar_link: autoGenerate ? defaultAvatar : null,
      agent_type: 'chat_bot',
    };

    if (isEditMode) {
      updateAgentMutation(
        {
          token: {
            agent_name: data.agent_name as string,
            agent_description: data.agent_description as string,
            prompt: data.prompt as string,
            model: data.model,
            is_public: data.is_public === 'public',
            is_clonable: data.is_clonable,
            agent_type: 'chat_bot',
            persona_id: data.persona_id,
            welcome_message: data.welcome_message as string,
            default_agent: false,
            auto_generate: autoGenerate,
            _id: agentId as string,
          },
        },
        {
          onSuccess: () => {
            refetchAgents();
            get();
            // queryClient.invalidateQueries({ queryKey: ['agents_user_all'] });
            toast({
              variant: 'success',
              title: toastLang.success,
              description: 'Agent successfully updated',
            });
            reset(data, { keepValues: true, keepDirtyValues: false });
          },
          onError: (error: any) => {
            if (error.response?.data.message) {
              toast({
                variant: 'destructive',
                title: toastLang.error,
                description: error.response?.data.message || errorLang.tryAgain,
              });
            }
          },
        },
      );
    } else {
      createAgentMutation(createPayload, {
        onSuccess: (response: ICreateAgentResponsePayload) => {
          createChatThreadMutation(
            {
              agent_id: response._id,
            },
            {
              onSuccess: (res: IChatThreadCreateResponsePayload) => {
                get();
                setCurrentChatThread(res._id);
                toast({
                  variant: 'success',
                  title: toastLang.success,
                  description: 'Agent successfully created!',
                });
                setChatBotBuilderCreated(true);
                navigate(
                  `${MAIN_ROUTES.AGENTS.VIEW_CHAT_BOT}?agent=${response._id}&thread=${res._id}`,
                );
              },
            },
          );
        },
        onError: (error: any) => {
          if (error.response?.data.message) {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: error.response?.data.message || errorLang.tryAgain,
            });
          }
        },
      });
    }
  };

  const handleChat = (text?: string) => {
    const formData = new FormData();
    formData.append('message', text || '');
    formData.append('agent_id', agentId as string);
    formData.append('chat_thread_id', currentChatThread);
    formData.append('remaining_tokens', '100000');
    // if (pressedVariableSendButton) {
    //   formData.append('prompt_variables', JSON.stringify([promptVariablesInputValues]));
    // }
    // formData.append('access_token', user.token);
    if (user) {
      formData.append('access_token', user.token);
      formData.append('user_id', user._id);
    }
    // if (savedApiKey) {
    //   formData.append('api_key', savedApiKey);
    // }

    // if (fileList.length > 0) {
    //   fileList.forEach((file: any) => {
    //     formData.append('files', file as any);
    //   });
    // }

    // if (
    //   usageRemainingTotalMemo !== null &&
    //   usageRemainingTotalMemo !== undefined
    // ) {
    //   formData.append('remaining_tokens', usageRemainingTotalMemo.toString());
    // }

    // const xhr = new XMLHttpRequest();
    setMessages((prev) => [
      ...prev,
      {
        _id: '1',
        chat_thread_id: [],
        role: 'assistant',
        content: '',
        suggested_replies: [],
        date_created: '',
        date_updated: '',
        is_context_cleared: false,
        feedback: null,
        files: {
          file_name: '',
          file_size: '',
        },
        is_pinned: false,
      },
    ]);

    xhr.open('POST', BUBOY.AGENTS.LLM.CHAT);
    setIsBotTyping(true);
    // setIsError(false);

    xhr.onprogress = () => {
      if (
        xhr.status === 500 ||
        xhr.status === 400 ||
        xhr.status === 404 ||
        !!xhr.response.error_message
      ) {
        setIsError(true);
        setIsBotTyping(false);
      }

      // if (event.currentTarget.status === 400) {
      //   const response = JSON.parse(xhr.responseText);
      //   const errorMessage: string = response.message;
      //   const errorMessageToCatch = 'The document';

      //   message.open({
      //     type: !errorMessage.startsWith(errorMessageToCatch)
      //       ? 'warning'
      //       : undefined,
      //     content: !errorMessage.startsWith(errorMessageToCatch) ? (
      //       errorMessage
      //     ) : (
      //       <div className="flex w-[300px] items-start gap-2 px-1 py-2">
      //         <InfoCircleFilled className="mt-1 text-lg text-[#faad14]" />
      //         <div className="flex flex-col items-start text-left">
      //           <p>
      //             The document you uploaded exceeds 3600 words, For handling
      //             larger documents, you may consider using
      //             <a
      //               href="https://app.bebot.page"
      //               className="text-center"
      //               target="_blank"
      //               rel="noreferrer"
      //             >
      //               &nbsp;app.bebot.page
      //             </a>
      //           </p>
      //         </div>
      //       </div>
      //     ),
      //     className: 'mx-auto',
      //   });

      //   setIsError(true);
      //   setIsBotTyping(false);
      //   if (!errorMessage.startsWith(errorMessageToCatch)) {
      //     setNoMoreTokens(true);
      //   }
      //   setUserInput('');
      //   setSuggestReplyLoading(false);
      //   // CLEAN .DOCX FILES
      //   if (fileList.length > 0) {
      //     setFileList([]);
      //   }
      // }
      else if (
        xhr.responseText.includes('{"data": [{"file_id":') ||
        xhr.responseText.includes('"data": ["file_id":') ||
        xhr.responseText.includes('"data": [{') ||
        xhr.responseText.includes('"data": [') ||
        xhr.responseText.includes('image_url')
      ) {
        queryClient.invalidateQueries(['message_thread']);
        setIsBotTyping(false);
        // setIsError(false);
        setBotResponse('');

        // setRefetchSingleAgent(true);
        // setUserInput('');

        // if (isInAgentSharePage) {
        //   createVisitPrompt.mutate(
        //     {
        //       token: {
        //         agent_id: selectedAgentId,
        //         type: 'prompt',
        //         unique_id: user ? user.token : selectedChatUniqueId,
        //         month: currentMonth.toLowerCase(),
        //         year: currentYear,
        //       },
        //     },
        //     {
        //       onSuccess: () => {
        //         // Handle success if needed
        //       },
        //       onError: (error: any) => {
        //         if (error.response?.data.server_response) {
        //           message.open({
        //             type: 'error',
        //             content: error.response?.data.message,
        //           });
        //         }
        //       },
        //     },
        //   );
        // }

        // CLEAN .DOCX FILES
        // if (fileList.length > 0) {
        //   setFileList([]);
        // }
      } else {
        const splitText = xhr.responseText.split('}{');
        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );
        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        setBotResponse(joinText);
      }
    };

    xhr.onerror = () => {
      // setIsError(true);
    };

    xhr.send(formData);
  };

  // const handleSendFollowUp = (
  //   responseData: string,
  //   chatAssistantLatestResponse: string,
  // ) => {
  //   setSuggestReplyLoading(true);
  //   sendFollowUp(
  //     {
  //       content: responseData,
  //       message_id: chatAssistantLatestResponse,
  //       access_token: user ? user.token : undefined,
  //       agent_id: agentId as string,
  //       api_key: undefined,
  //       remaining_tokens: 100000,
  //     },
  //     {
  //       onSuccess: () => {
  //         queryClient.invalidateQueries(['message_thread']);
  //         setSuggestReplyLoading(false);
  //       },
  //       onError: (error: any) => {
  //         // NO MORE TOKENS
  //         if (error.response?.request?.status === 400) {
  //           setIsError(true);
  //           setIsBotTyping(false);
  //           setSuggestReplyLoading(false);
  //           // CLEAN .DOCX FILES
  //           // if (fileList.length > 0) {
  //           //   setFileList([]);
  //           // }
  //         }

  //         if (error.response?.data.server_response) {
  //           toast({
  //             variant: 'destructive',
  //             title: toastLang.error,
  //             description: errorLang.tryAgain,
  //           });
  //         }
  //       },
  //     },
  //   );
  // };

  const handleDeleteAgent = (id: string) => {
    deleteAgentMutation(
      { _id: id },
      {
        onSuccess: () => {
          toast({
            variant: 'success',
            title: toastLang.success,
            description: toastLang.description('Agent successfully deleted!'),
          });
          setOpenDeleteDialog(false);
          setIsEditMode(false);
          reset();
          window.location.href = MAIN_ROUTES.AGENTS.CREATE_CHAT;
          setCurrentChatThread('');
          setMessages([]);
        },
        onError: (error: any) => {
          if (error.response?.data.message) {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: error.response?.data.message || errorLang.tryAgain,
            });
          }
        },
      },
    );
  };

  const handleDeletePersona = (id: string) => {
    deletePersonaMutation(
      { persona_id: id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['persona']);
          refetchAgent();
          toast({
            variant: 'success',
            title: toastLang.success,
            description: toastLang.description(
              `deleted ${currentPersona?.persona_name}!`,
            ),
          });
          setOpenDeletePersona(false);
        },
        onError: (error: any) => {
          if (error.response?.data.message) {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: error.response?.data.message || errorLang.tryAgain,
            });
          }
        },
      },
    );
  };

  const handleTags = () => {
    setModalConfig({
      modalOpen: true,
      modalChildren: <TagsModalContent selectedAgent={agentDataMemo[0]} />,
      modalClass: 'w-[40rem] p-8',
      onClose: () => {
        refetchAgents();
      },
    });
  };

  const handlePersona = () => {
    setModalConfig({
      modalOpen: true,
      modalChildren: (
        <CreatePersonaModalContent
          refetch={refetchAgent}
          onClose={closeModal}
          isEdit={isEditPersona}
          currentPersona={currentPersona}
        />
      ),
      modalClass: 'w-[37.5rem] px-8 py-6',
    });
  };

  const validateText = (value: string) => {
    let errorMessage = '';
    const wordCount = value.trim().split(/\s+/).length;
    const maxWords = 40;

    if (!autoGenerate && !value.trim()) {
      errorMessage = 'This field is required';
    } else if (wordCount > maxWords) {
      errorMessage = `Maximum ${maxWords} words allowed`;
    }

    setCurrentWordCount(wordCount);

    return errorMessage || true; // return true if no error, else return error message
  };

  const validateInputs = (value: any) => {
    if (!value.trim()) {
      return 'This field is required';
    }
    return true;
  };

  // const { shareAgent } = agentServices();
  // const { mutateAsync: shareAgentMutation } = useMutation(shareAgent);

  // const handleShareAgent = (payload: IShareAgentRequestPayload) => {
  //   shareAgentMutation(payload, {
  //     onSuccess: (response: IShareAgentResponsePayload) => {
  //       setShare({ ...share, shareLink: response._id });
  //       copyText(
  //         `${window.location.origin}agents/chat?agent=${share.shareLink}`,
  //       );
  //     },
  //     onError: (error: any) => {
  //       toast({
  //         variant: 'destructive',
  //         title: toastLang.error,
  //         description: error.response?.data.message || errorLang.tryAgain,
  //       });
  //     },
  //   });
  // };

  useEffect(() => {
    if (agentId) {
      setIsEditMode(true);
      setChatBotBuilderCreated(true);
      queryClient.invalidateQueries(['agents_user_all']);
    }
  }, [agentId]);

  useEffect(() => {
    if (threadId) {
      setCurrentChatThread(threadId);
    }
  }, [agentId]);

  useEffect(() => {
    if (isEditMode && agentDataMemo.length > 0) {
      reset({
        prompt: agentDataMemo[0].prompt,
        persona_id: agentDataMemo[0].persona?._id,
        welcome_message: agentDataMemo[0].welcome_message,
        agent_name: agentDataMemo[0].agent_name,
        agent_description: agentDataMemo[0].agent_description,
        is_public: agentDataMemo[0].is_public ? 'public' : 'private',
        is_clonable: agentDataMemo[0].is_clonable,
        model: agentDataMemo[0].model,
      });

      setAgentStatus(agentDataMemo[0].status);
      setIsPublic(getValues('is_public'));
    }
  }, [agentData]);

  useEffect(() => {
    if (messageThreadMemo && messageThreadMemo.length > 0) {
      setMessages(chatData as IMessages[]);
      // if (
      //   messageThreadMemo[0].suggested_replies.length === 0 &&
      //   messageThreadMemo.length > 1
      // ) {
      //   handleSendFollowUp(
      //     messageThreadMemo[0].content,
      //     messageThreadMemo[0]._id,
      //   );
      // }
    }
  }, [messageThreadMemo, hasNextPage]);

  useEffect(() => {
    if (topInview) {
      if (chatRef && chatRef.current && hasNextPage) {
        fetchNextPage();

        setTimeout(() => {
          if (chatRef && chatRef.current) {
            chatRef.current.scrollTop = 10;
          }
        }, 0);
      }
    }
  }, [topInview, chatRef, hasNextPage]);

  useEffect(() => {
    if (botResponse !== '') {
      setMessages((prev) =>
        prev.map((item, index) =>
          index === prev.length - 1 ? { ...item, content: botResponse } : item,
        ),
      );
    }
  }, [botResponse, isBotTyping]);

  useEffect(() => {
    if (chatRef && chatRef.current) {
      if (isBotTyping || messageThread) {
        // add delete and feedback
        const { scrollHeight } = chatRef.current;
        chatRef.current.scrollTop = scrollHeight;
      }
    }
  }, [chatRef, messages, isBotTyping, messageThread]);

  useEffect(() => {
    if (!isEditMode) {
      const [prompt, persona] = watchFields;
      if (prompt && persona) {
        setIsButtonDisabled(false);
      } else {
        setIsButtonDisabled(true);
      }
      setIsPublic(getValues('is_public'));
    }
  }, [watchFields]);

  useEffect(() => {
    if (agentStatus === 'Success' && isEditMode) {
      get();
    }
  }, [agentStatus]);

  if (agentIsError || messageThreadError || agentError || isError) {
    return <ErrorPage />;
  }

  if (agentIsLoading || isLoading) {
    return (
      <div className="flex items-center justify-center w-screen h-screen -mt-28 -ml-14">
        <AnimatedLoader
          className="!me-0 text-text-paragraph"
          height={35}
          width={35}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col pb-0">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel className="min-w-[450px] w-full flex-1 border-r border-stroke-card h-screen">
          {/* Create Form */}
          <div className="col-span-2 bg-input-and-foreground-main text-text-paragraph p-4 gap-4 flex flex-col w-full h-[calc(100vh-130px)] border-b border-stroke-card scrollbar">
            <div className="flex items-center justify-between">
              <Flex variant="startCentered" className="gap-3">
                <Heading className="font-bold" level={4}>
                  {myAgentsLang.createChatbotTitle}
                </Heading>
                <p className="text-xs bg-[#F1E6FC] text-[#7D29D1] border-[#7D29D1] border-2 px-2 py-0.5 rounded-md">
                  Chat
                </p>
              </Flex>

              <Avatar className="w-10 h-10 inner-shadow-avatar">
                <AvatarImage
                  src={
                    agentDataMemo.length > 0 && isEditMode
                      ? agentDataMemo[0].avatar || ''
                      : defaultAvatar
                  }
                />
                <AvatarFallback className="flex items-center justify-center w-10 h-10 bg-white border rounded-full border-black/30">
                  <Icon icon="svg-spinners:3-dots-fade" />
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex items-center justify-between">
              <Controller
                name="model"
                rules={{ required: 'This field is required' }}
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled
                  >
                    <SelectTrigger className="w-auto gap-2 p-2 m-0 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                      <SelectItem value="gpt-4">GPT-4</SelectItem>
                      {/* <SelectItem value="Mixtral-8x7B-Instruct-v0.1">
                        Mixstral 7b - Anyscale
                      </SelectItem>
                      <SelectItem value="groq/mixtral-8x7b-32768">
                        Mixstral 7b - Groq
                      </SelectItem>
                      <SelectItem value="anthropic/claude-3-opus-20240229">
                        Claude 3 - Opus
                      </SelectItem>
                      <SelectItem value="groq/llama3-70b-8192">
                        Llama 3 - Groq
                      </SelectItem> */}
                    </SelectContent>
                  </Select>
                )}
              />

              <div className="flex items-center justify-end">
                <Button
                  id="tags-button-createbot"
                  variant="ghost"
                  className="p-1 h-fit w-fit"
                  disabled={
                    !isEditMode || (agentStatus !== 'Success' && isEditMode)
                  }
                  onClick={handleTags}
                >
                  <TagOutlined
                    height={16}
                    width={16}
                    color={isEditMode ? 'black' : '#64748B'}
                  />
                </Button>
                <Button
                  id="share-button-createbot"
                  variant="ghost"
                  className="p-1 h-fit w-fit"
                  disabled={
                    !isEditMode ||
                    isSharing ||
                    (agentStatus !== 'Success' && isEditMode)
                  }
                  onClick={() => {
                    handleShareButtonClick({
                      share_id: agentDataMemo[0].share_id,
                      agent_type: agentDataMemo[0].agent_type,
                    });
                    // handleShareStats(agents[0]._id);
                  }}
                >
                  <ShareAltOutlined
                    height={16}
                    width={16}
                    color={isEditMode ? 'black' : '#64748B'}
                  />
                </Button>
                <Button
                  id="delete-button-createbot"
                  variant="ghost"
                  className={`h-fit w-fit p-1 ${
                    !isEditMode && 'opacity-25 pointer-events-none'
                  }`}
                  onClick={() => {
                    setOpenDeleteDialog(true);
                  }}
                  disabled={
                    !isEditMode || (agentStatus !== 'Success' && isEditMode)
                  }
                >
                  <DeleteOutlined className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-4 ">
                {/* <div className="grid items-center w-full gap-2">
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <>
                    <Label
                      htmlFor="role"
                      className="flex items-center w-full gap-2"
                    >
                      Role{' '}
                      <InfoCircleFilled
                        height={16}
                        width={16}
                        color="#033158"
                        className="cursor-pointer"
                      />
                    </Label>
                    <Textarea
                      id="role"
                      placeholder="Describe what your chatbot agent does and how it does it."
                      rows={3}
                      {...field}
                    />
                  </>
                )}
              />
            </div> */}
                <div className="grid items-center w-full gap-2">
                  <Controller
                    disabled={
                      (isEditMode && agentDataMemo[0]?.default_agent) ||
                      (agentStatus !== 'Success' && isEditMode)
                    }
                    name="prompt"
                    rules={{
                      required: 'This field is required',
                      validate: validateInputs,
                    }}
                    control={control}
                    render={({ field }) => (
                      <>
                        <Label
                          htmlFor="prompt"
                          className="flex items-center w-full gap-2"
                        >
                          Prompt
                          <HoverCard>
                            <HoverCardTrigger asChild>
                              <div className="w-4 h-4 p-0 m-0 ">
                                <InfoCircleFilled
                                  height={16}
                                  width={16}
                                  color="#033158"
                                  className="cursor-pointer"
                                />
                              </div>
                            </HoverCardTrigger>
                            <HoverCardContent
                              className="px-2 py-1 w-80"
                              align="start"
                            >
                              <Prompt />
                            </HoverCardContent>
                          </HoverCard>
                        </Label>
                        <Textarea
                          className={cn(
                            'resize-none scrollbar h-36',
                            errors.prompt &&
                              'border border-red-500 focus-visible:ring-red-500',
                          )}
                          id="prompt"
                          placeholder="Write your prompt here."
                          rows={4}
                          {...field}
                        />
                      </>
                    )}
                  />
                  {errors.prompt && (
                    <span className="text-xs text-red-500">
                      {errors.prompt.message}
                    </span>
                  )}
                </div>
                <div className="grid items-center w-full gap-2">
                  <Controller
                    name="persona_id"
                    rules={{ required: 'This field is required' }}
                    control={control}
                    render={({ field }) => (
                      <>
                        <Label htmlFor="persona">Persona</Label>

                        <Select
                          disabled={
                            (isEditMode && agentDataMemo[0]?.default_agent) ||
                            (agentStatus !== 'Success' && isEditMode)
                          }
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger
                            className={cn(
                              'w-auto max-w-[184px] m-0 gap-2 p-2 text-xs border-stroke-card',
                              errors.persona_id &&
                                'border border-red-500 focus:ring-red-500',
                            )}
                            onClick={() => setIsSelectOpen(!isSelectOpen)}
                          >
                            <SelectValue placeholder="Select Persona">
                              {field.value
                                ? agentPersonaData?.data.find(
                                    (item) => item?._id === field.value,
                                  )?.persona_name || 'Select Persona'
                                : 'Select Persona'}
                            </SelectValue>
                          </SelectTrigger>
                          {isSelectOpen && (
                            <SelectContent align="start">
                              <Button
                                id="create-new-button-createbot"
                                variant="ghost"
                                className="w-full px-2"
                                onClick={() => {
                                  handlePersona();
                                  setIsEditPersona(false);
                                  setCurrentPersona(undefined);
                                  setIsSelectOpen(false);
                                }}
                              >
                                <div className="flex items-center justify-between w-full">
                                  Create new <PlusIcon />
                                </div>
                              </Button>
                              {agentPersonaData &&
                                agentPersonaData.data.length > 0 &&
                                agentPersonaData.data.map((item) => (
                                  <div className="relative group">
                                    <SelectItem
                                      data-persona={`create-chatbot-${item.persona_name}`}
                                      key={item._id}
                                      value={item._id}
                                      className="rounded-md "
                                      id={item.persona_name
                                        .toLowerCase()
                                        .replace(' ', '-')}
                                    >
                                      {ellipseText(item.persona_name, 12)}

                                      {/* Edit and Delete buttons */}
                                    </SelectItem>
                                    {!item.is_default && (
                                      <div className="absolute top-0 right-0 flex items-center mt-2 mr-2 space-x-1 opacity-0 hover:bg-white group-hover:opacity-100">
                                        <Button
                                          id="edit-button-createbot"
                                          variant="ghost"
                                          className="flex items-center justify-center w-5 h-5 p-0 pointer-events-auto "
                                          onClick={() => {
                                            setCurrentPersona(item);
                                            setIsEditPersona(true);
                                            handlePersona();
                                            setIsSelectOpen(false);
                                          }}
                                        >
                                          <Edit3
                                            height={14}
                                            width={14}
                                            color="black"
                                          />
                                        </Button>
                                        <Button
                                          id="delete-persona-button-createbot"
                                          variant="ghost"
                                          className="flex items-center justify-center w-5 h-5 p-0 "
                                          onClick={() => {
                                            setOpenDeletePersona(true);
                                            setCurrentPersona(item);
                                            setIsSelectOpen(false);
                                          }}
                                        >
                                          <AiOutlineDelete
                                            height={15}
                                            width={15}
                                            color="black"
                                          />
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                            </SelectContent>
                          )}
                        </Select>
                      </>
                    )}
                  />
                  {errors.persona_id && (
                    <span className="text-xs text-red-500">
                      {errors.persona_id.message}
                    </span>
                  )}
                </div>
                <div className="grid items-center w-full gap-2">
                  <Controller
                    name="welcome_message"
                    control={control}
                    rules={
                      autoGenerate
                        ? {}
                        : {
                            required: 'This field is required',
                            validate: validateInputs,
                          }
                    }
                    disabled={
                      isEditMode
                        ? !!agentDataMemo.length &&
                          agentDataMemo[0]?.default_agent
                        : autoGenerate
                    }
                    render={({ field }) => (
                      <>
                        <Label
                          htmlFor="intro-message"
                          className="flex items-center justify-between w-full"
                        >
                          Intro Message{' '}
                          <div className="flex items-center gap-2 text-xs">
                            <Switch
                              disabled={agentStatus !== 'Success' && isEditMode}
                              checked={autoGenerate}
                              onCheckedChange={(checked) => {
                                setAutoGenerate(checked);
                                if (!isEditMode) {
                                  if (checked) {
                                    reset({
                                      ...getValues(), // Preserve other form values
                                      welcome_message: '',
                                      agent_name: '',
                                      agent_description: '',
                                    });
                                  }
                                }
                              }}
                            />{' '}
                            Auto-generate
                          </div>
                        </Label>
                        <Textarea
                          id="intro-message"
                          className={cn(
                            'resize-none scrollbar',
                            errors.welcome_message &&
                              !autoGenerate &&
                              'border border-red-500 focus-visible:ring-red-500',
                            autoGenerate && 'pointer-events-none opacity-50',
                          )}
                          placeholder="Enter your intro message"
                          rows={5}
                          disabled={isEditMode ? false : autoGenerate}
                          {...field}
                        />
                      </>
                    )}
                  />
                  {errors.welcome_message && !autoGenerate && (
                    <span className="text-xs text-red-500">
                      {errors.welcome_message.message}
                    </span>
                  )}
                </div>
                <div className="grid items-center w-full gap-2">
                  <Controller
                    name="agent_name"
                    rules={
                      autoGenerate
                        ? {}
                        : {
                            required: 'This field is required',
                            validate: validateInputs,
                          }
                    }
                    control={control}
                    disabled={
                      isEditMode
                        ? !!agentDataMemo.length &&
                          agentDataMemo[0]?.default_agent
                        : autoGenerate
                    }
                    render={({ field }) => (
                      <>
                        <Label htmlFor="name">Agent name</Label>
                        <Input
                          id="name"
                          placeholder="Enter your agent name"
                          disabled={isEditMode ? false : autoGenerate}
                          {...field}
                          className={cn(
                            'truncate border-stroke-card bg-background-main',
                            errors.agent_name &&
                              !autoGenerate &&
                              'border border-red-500 focus-visible:ring-red-500',
                            autoGenerate && 'pointer-events-none opacity-50',
                          )}
                          maxLength={20}
                        />
                      </>
                    )}
                  />
                  {errors.agent_name && !autoGenerate && (
                    <span className="text-xs text-red-500">
                      {errors.agent_name.message}
                    </span>
                  )}
                </div>
                <div className="grid items-center w-full gap-2">
                  <Controller
                    name="agent_description"
                    // rules={
                    //   autoGenerate ? {} : { required: 'This field is required' }
                    // }
                    rules={autoGenerate ? {} : { validate: validateText }}
                    // {revalidate}

                    control={control}
                    disabled={isEditMode ? false : autoGenerate}
                    render={({ field }) => (
                      <>
                        <Label htmlFor="description">Agent Description</Label>
                        <Textarea
                          id="description"
                          placeholder="Describe your agent"
                          rows={4}
                          className={cn(
                            'resize-none scrollbar',
                            errors.agent_description &&
                              !autoGenerate &&
                              'border border-red-500 focus-visible:ring-red-500',
                            autoGenerate && 'pointer-events-none opacity-50',
                          )}
                          disabled={isEditMode ? false : autoGenerate}
                          {...field}
                          onChange={async (e) => {
                            validateText(e.target.value);
                            field.onChange(e.target.value);
                            await trigger('agent_description');
                          }}
                          // {...field}
                        />
                      </>
                    )}
                  />

                  {currentWordCount !== 0 && !errors.agent_description && (
                    <span className="text-xxs">
                      Current Word Count: {currentWordCount} / Max Word Count:
                      40
                    </span>
                  )}
                  {errors.agent_description && !autoGenerate && (
                    <span className="text-xs text-red-500">
                      {errors.agent_description.message}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-start gap-4">
                  <Controller
                    name="is_public"
                    control={control}
                    render={({ field }) => (
                      <Select
                        disabled={isEditMode && agentDataMemo[0]?.default_agent}
                        onValueChange={(value) => {
                          setIsPublic(value);
                          field.onChange(value);
                        }}
                        value={field.value}
                      >
                        <SelectTrigger
                          disabled={user?.account_type !== 'admin'}
                          className="w-[86px] m-0 gap-2 p-2 text-xs"
                        >
                          <SelectValue placeholder="Select Privacy" />
                        </SelectTrigger>
                        <SelectContent align="start">
                          <SelectItem value="public" className="rounded-md">
                            Public
                          </SelectItem>
                          <SelectItem value="private" className="rounded-md">
                            Private
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />

                  <Controller
                    name="is_clonable"
                    control={control}
                    render={({ field }) => (
                      <div
                        className={cn(
                          'flex items-center justify-center gap-2 text-xs',
                          'hidden',
                        )}
                      >
                        <Switch
                          disabled={
                            (isEditMode && agentDataMemo[0]?.default_agent) ||
                            isPublic === 'private'
                          }
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          backgroundBlue
                        />{' '}
                        Clonable{' '}
                        <HoverCard>
                          <HoverCardTrigger asChild>
                            <div className="w-4 h-4 p-0 m-0 ">
                              <InfoCircleFilled
                                height={16}
                                width={16}
                                color="#033158"
                                className="cursor-pointer"
                              />
                            </div>
                          </HoverCardTrigger>
                          <HoverCardContent
                            className="w-[340px] py-1 px-2"
                            align="start"
                          >
                            {createAgentsLang.clonable}
                          </HoverCardContent>
                        </HoverCard>
                      </div>
                    )}
                  />
                </div>
              </div>

              <div className="fixed bottom-[22px] left-44">
                {isEditMode ? (
                  <Button
                    id="update-button-createbot"
                    variant="default"
                    loading={createAgentLoading || updateAgentLoading}
                    disabled={
                      !isDirty ||
                      !dirtyFields ||
                      createAgentLoading ||
                      updateAgentLoading
                    }
                  >
                    Update
                  </Button>
                ) : (
                  <Button
                    id="create-agent-button-createbot"
                    variant="default"
                    loading={createAgentLoading || updateAgentLoading}
                    disabled={
                      !isDirty ||
                      !dirtyFields ||
                      createAgentLoading ||
                      updateAgentLoading ||
                      isEditMode ||
                      isCreateClicked ||
                      isButtonDisabled
                    }
                  >
                    Create Agent
                  </Button>
                )}
              </div>
            </form>
          </div>
          <div className="flex justify-between p-4">
            <Button
              id="cancel-button-createbot"
              className="border-stroke-card text-text-paragraph"
              type="button"
              variant="outline"
              onClick={() => {
                navigate(MAIN_ROUTES.AGENTS.MY_AGENTS);
              }}
            >
              Cancel
            </Button>
            <Button
              id="view-agent-button-createbot"
              type="button"
              variant="outline"
              className={`h-full items-center py-2 border-stroke-card text-text-paragraph ${
                !isChatBotBuilderCreated && 'hidden'
              }`}
              onClick={() => {
                window.location.href = `${window.location.origin}/agents/chat?agent=chatbot&chatThreadId=${currentChatThread}&agentId=${agentId}`;
              }}
              disabled={agentStatus !== 'Success'}
            >
              View Agent
            </Button>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel className="min-w-[450px] flex-1">
          {/* Playground */}
          <div className="col-span-1 w-full  h-[calc(100vh-50px)] rounded-md flex flex-col  overflow-hidden sticky top-0 right-0">
            <div className="flex items-center justify-between px-4 py-3">
              <Flex className="items-center gap-2">
                {agentStatus !== 'Success' && isEditMode && (
                  <AnimatedLoader
                    className="!me-0 aspect-square text-[#717171]"
                    height={25}
                    width={25}
                  />
                )}
                <Heading className="font-bold" level={4}>
                  {agentDataMemo.length > 0 && agentStatus === 'Success'
                    ? ellipseText(agentDataMemo[0].agent_name, 25)
                    : 'Chatbot Name'}
                </Heading>
              </Flex>
              <Button
                id="clear-chat-button-createbot"
                variant="outline"
                className="hidden bg-background-main"
                size="sm"
                disabled={
                  agentDataMemo.length === 0 || !isChatBotBuilderCreated
                }
              >
                Clear Chat
              </Button>
            </div>

            {/* chat container */}

            <Separator className="my-1 bg-stroke-card" />

            <div className="flex flex-col items-start justify-end border rounded-md border-gray-500/0 bg-red-500/0">
              <div
                className="w-full flex flex-col-reverse h-[calc(100vh-206px)] px-6 scrollbar overflow-y-auto py-3"
                ref={chatRef}
                style={{ paddingBottom: `${clientHeight + 8}px` }}
              >
                <div className="flex flex-col">
                  {messageThreadMemo.length >= 10 &&
                  hasNextPage &&
                  !isLoading ? (
                    <div className="" ref={topRef}>
                      <AnimatedLoader className="text-white" />
                    </div>
                  ) : null}
                  {messages.length > 0
                    ? messages.map((message) => (
                        <div>
                          {message.role === 'user' ? (
                            <div className="flex flex-col items-end">
                              {isLoading ? (
                                <AnimatedLoader className="text-white" />
                              ) : (
                                <AgentUserChat
                                  message={message.content!}
                                  key={message._id}
                                  id={message._id}
                                  refetch={get}
                                  isBotTyping={isBotTyping}
                                  agentStatus={agentStatus}
                                />
                              )}
                            </div>
                          ) : (
                            <div className="pb-0">
                              <AgentBotChat
                                id={message._id}
                                feedback={message.feedback}
                                message={message.content!}
                                key={message._id}
                                suggestedReplies={message.suggested_replies}
                                setMessages={setMessages}
                                avatar={
                                  agentDataMemo.length > 0 &&
                                  isEditMode &&
                                  agentStatus === 'Success' &&
                                  agentDataMemo[0].avatar !== null
                                    ? agentDataMemo[0].avatar
                                    : defaultAvatar
                                }
                                avatarName={
                                  agentDataMemo.length > 0
                                    ? ellipseText(
                                        agentDataMemo[0].agent_name,
                                        25,
                                      )
                                    : ''
                                }
                                handleChat={handleChat}
                                isBotTyping={isBotTyping}
                                welcomeMessage={
                                  agentDataMemo.length > 0 &&
                                  message.content ===
                                    agentDataMemo[0].welcome_message
                                }
                                refetch={get}
                                agentStatus={agentStatus}
                              />
                            </div>
                          )}
                          {message.is_context_cleared && <ContextCleared />}
                        </div>
                      ))
                    : null}
                </div>
              </div>

              <div className="absolute w-full px-10 bottom-6">
                <CustomTextArea
                  placeholder="Test your chatbot here"
                  setMessages={setMessages}
                  isAgentChat
                  handleChat={handleChat}
                  isEditMode={isEditMode}
                  isDisabled={!isChatBotBuilderCreated}
                  refetch={get}
                  isBotTyping={isBotTyping}
                  agentStatus={agentStatus}
                  setClientHeight={setClientHeight}
                />
              </div>
            </div>
            {/* <Button className="w-20">Publish</Button> */}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      <AlertDialog open={openDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Agent</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              agent from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-delete-button-createbot"
              variant="outline"
              disabled={isDeleteLoading}
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              id="continue-delete-button-createbot"
              variant="default"
              onClick={() => {
                if (agentId) {
                  handleDeleteAgent(agentId as string);
                }
              }}
              loading={isDeleteLoading}
              disabled={isDeleteLoading}
            >
              Continue
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={openDeletePersona}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this &quot;
              {currentPersona?.persona_name}&quot;?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-delete-persona-button-createbot"
              variant="outline"
              onClick={() => setOpenDeletePersona(false)}
            >
              Cancel
            </Button>
            <Button
              id="confirm-delete-persona-button-createbot"
              variant="default"
              onClick={() => {
                if (currentPersona) {
                  handleDeletePersona(currentPersona._id as string);
                }
              }}
              loading={deletePersonaLoading}
              disabled={deletePersonaLoading}
            >
              Confirm
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CreateChatBot;
