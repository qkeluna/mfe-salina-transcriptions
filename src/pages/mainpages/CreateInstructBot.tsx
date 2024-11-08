/* eslint-disable no-plusplus */
/* eslint-disable no-lone-blocks */
/* eslint-disable react/button-has-type */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable array-callback-return */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/jsx-boolean-value */
/* eslint-disable react/no-array-index-key */
/* eslint-disable react/no-unstable-nested-components */
import {
  DeleteOutlined,
  InfoCircleFilled,
  ShareAltOutlined,
  TagOutlined,
} from '@/assets/icons';
import Plus from '@/assets/icons/Plus';
import AgentBotChat from '@/components/customs/Agents/AgentBotChat';
// import AgentUserChat from '@/components/customs/Agents/AgentUserChat';
import TagsModalContent from '@/components/customs/Agents/MyAgents/TagsModalContent';
import ContentEditable from '@/components/customs/CreateInstructBot/ContentEditable';
import EmptyInput from '@/components/customs/CreateInstructBot/EmptyInput';
// import PreviewModalContent from '@/components/customs/CreateInstructBot/PreviewModalContent';
import PromptInputLabel from '@/components/customs/CreateInstructBot/PromptInputLabel';

// import TestPromptBox from '@/components/customs/CreateInstructBot/TestPromptBox';
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
import { Flex } from '@/components/customs/Wrappers';
import { Button, Checkbox, Input, Label } from '@/components/ui';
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
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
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
import { agentServices } from '@/dataServices/buboy/agentServices';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import { useUploadReferenceService } from '@/dataServices/buboy/uploadReference';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import useUpload from '@/hooks/useUpload';
import { copyText } from '@/lib/helpers/copyText';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getHostname } from '@/lib/helpers/stringHelpers';
import { createAgentsLang, myAgentsLang } from '@/lib/lang/agentLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IChatThreadCreateResponsePayload,
  IMessages,
} from '@/lib/typings/IAgentChatThread';
// import { IAgentIcon } from '@/lib/typings/IAgentIcon';
import { IShareAgentRequestPayload } from '@/lib/typings/IAgentShare';
import {
  ICreateAgentRequestPayload,
  ICreateAgentResponsePayload,
} from '@/lib/typings/ICreateAgent';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { BUBOY } from '@/shared/endpoints/endpoints';
import '@/styles/scrollbar.css';
import { useAgentListStore, useAgentStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotBuilderStore } from '@/zustand/stores/chatBotBuilderStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import DOMPurify from 'dompurify';
import { Dot, Edit3 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, FieldValues, useForm } from 'react-hook-form';
import { AiOutlineDelete, AiOutlinePlus } from 'react-icons/ai';
// import { IoClose } from 'react-icons/io5';
import { motion } from 'framer-motion';
// import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md';
import defaultAvatar from '@/assets/defaultAvatar.png';
import FileUploadCards from '@/components/customs/CreateInstructBot/FileUploadCards';
import { Icon } from '@iconify/react';
import { IoClose } from 'react-icons/io5';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
// import { userVideoInfo, useUploadVideoFile } from '@/dataServices/salina';
import CreateCategoryModalContent from '@/components/customs/Agents/MyAgents/CreateCategoryModalContent';
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import BotModal from '@/components/customs/ChatAgent/BotModal';
import ErrorPage from '@/components/customs/errors/ErrorPage';
import { useAgentCategoryService } from '@/dataServices/buboy/category';
import { LINK_REGEX, MAX_FILE_SIZE_MB } from '@/lib/constants';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { getFileTypeIcons } from '@/lib/helpers/getFileTypeIcon';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { modalLang } from '@/lib/lang/modalLang';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useChatStore } from '@/zustand/stores/chatStore';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
// import { LINK_REGEX } from '@/lib/constants';

// const getRandomIconString = (iconsDataMemo: IAgentIcon[] | undefined) => {
//   if (!iconsDataMemo || iconsDataMemo.length === 0) {
//     return undefined;
//   }
//   const randomIndex = Math.floor(Math.random() * iconsDataMemo.length);
//   const randomItem = iconsDataMemo[randomIndex];

//   return randomItem || undefined;
// };

type FormValues = {
  role: string;
  prompt: string;
  welcome_message: string;
  agent_name: string;
  agent_description: string;
  is_public: string;
  is_clonable: boolean;
  model: string;
  category_id: string;
  reference_file: undefined;
  reference_link: string[];
  make_with_ai_video: boolean;
  make_with_ai_documents: boolean;
};

const CreateInstructBot = () => {
  const { toast } = useToast();

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const xhr = new XMLHttpRequest();

  // ALL STATE

  // const [model, setModel] = useState('gpt-3.5-turbo-16k');
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  // const [isEditPersona, setIsEditPersona] = useState(false);
  const [openDeleteCategory, setOpenDeleteCategory] = useState(false);
  // const [currentPersona] = useState<IPersona>();
  const [botResponse, setBotResponse] = useState('');
  const [response, setResponse] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [agentStatus, setAgentStatus] = useState('');
  const [isPublic, setIsPublic] = useState('public');
  const [hasPromt, setHasPromt] = useState<boolean | undefined>();
  const [currentWordCount, setCurrentWordCount] = useState(0);
  const [isUpdateButtonEnabled, setIsUpdateButtonEnabled] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [isViewAgentClicked, setIsViewAgentClicked] = useState(false);
  const [isSelectOpen, setIsSelectOpen] = useState(true);

  const [isReferenceLinksEmpty, setIsReferenceLinkEmpty] = useState(true);
  const [isLinkInvalid, setIsLinkInvalid] = useState(false);
  const [, setSelectedFocus] = useState<string | string[]>();
  const [isSharing, setIsSharing] = useState(false);
  const [isCreateClicked, setisCreateClicked] = useState(false);

  const chatRef = useRef<HTMLDivElement>(null);
  const hiddenFileInput = useRef<HTMLInputElement>(null);

  const scrollToBottom = useScrollToBottom();

  const [searchParams] = useSearchParams();

  const agentId = searchParams.get('agent');
  const threadId = searchParams.get('thread');

  // ALL HOOKS
  const promptRef = useRef<HTMLDivElement>(null);

  // WILL USE STATE LATER
  // const sampleResult = '';

  // ZUSTAND GLOBAL STATE
  const { user } = useAuthStore();
  const { isChatBotBuilderCreated, setChatBotBuilderCreated, isError } =
    useChatBotBuilderStore();
  const { fileAttachment, s3url } = useInstructBotFileStore();
  const { setModalConfig, closeModal } = useMainStore([
    'setModalConfig',
    'closeModal',
  ]);
  const {
    inputValue,
    inputKey,
    inputMode,
    inputTools,
    setInputKey,
    setInputValue,
    setInputTools,
    setInputMode,
    options,
    setOptions,
    // setStyleFileList,
    // styleFileList,
    // referenceFilelist,
    // setReferenceFileList,
    uploadRef,
    setUploadRef,
    clearInputKeyandValue,
    refFileIds,
    setRefFileIds,
    isContentDirty,
    setIsContentDirty,
    fileStatus,
    isFileUploading,
    setIsFileUploading,
    isVideoUploading,
    isDeletingFile,
    setIsDeletingFile,
    isFileProgressError,
    setIsFileProgressError,
    setFileErrorMessage,
    setFileIdMap,
    fileIdMap,
    removeRefFileId,
    removeFileIdMapEntry,
    setIsSubmitClicked,
    isOptionsClicked,
    setIsEditCategory,
    currentCategory,
    setCurrentCategory,
  } = useInstructBotStore();

  const { setBuboyResponse, chat, setChat } = useChatStore([
    'setBuboyResponse',
    'chat',
    'setChat',
  ]);
  const { currentChatThread, setCurrentChatThread } = useAgentStore([
    'currentChatThread',
    'setCurrentChatThread',
  ]);
  const { setAgentId } = useAgentListStore(['setAgentId']);
  const { handleSelectFile } = useUpload();
  const { fileList, setFileList } = useFileStore();
  const {
    handleSubmit,
    control,
    reset,
    getValues,
    trigger,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<FormValues>({
    mode: 'onChange',
    defaultValues: {
      role: '',
      prompt: '',
      welcome_message: '',
      agent_name: '',
      agent_description: '',
      is_public: 'private',
      is_clonable: false,
      // persona_id: undefined,
      model: 'gpt-4',
      reference_file: undefined,
      category_id: '',
      reference_link: [],
    },
  });

  const { getAgents, createAgent, updateAgent, deleteAgent } =
    userAgentService();
  // const { getIcons } = agentIconService();
  const { createChatThread } = chatThreadService();
  const { getMessageThread } = messageThreadService();
  const { deleteReference, uploadReference } = useUploadReferenceService();
  const { shareAgents } = agentServices();
  const { getAllCategory, deleteCategory } = useAgentCategoryService();

  // const { data: iconsData } = getIcons(
  //   isBotTyping || promptRef?.current ? false : undefined,
  // );
  // const { data: agentPersonaData, refetch: refetchDataPersona } = getAllPersona(
  //   { limit: 100 },
  // );
  // const a = agentPersonaData?.data?.map((item) => {
  //   console.log(`${item._id}-${item.persona_name}`);
  //   return '';
  // });

  // console.log(a);

  const {
    data: categoryData,
    refetch: refetchCategory,
    hasNextPage: categoryHasNextPage,
    fetchNextPage: fetchCategoryNextPage,
  } = getAllCategory({
    payload: {
      limit: 10,
    },
    enabled: user?.account_type === 'admin',
  });

  const { ref: categoryRef, inView: categoryInView } = useInView({
    threshold: 0,
  });

  useEffect(() => {
    if (categoryInView) {
      if (categoryHasNextPage) {
        fetchCategoryNextPage();
      }
    }
  }, [categoryInView, categoryHasNextPage]);

  const categoryDataMemo = useMemo(() => {
    if (categoryData) {
      return categoryData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [categoryData]);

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
    enabled: !!agentId,
    retry: 0,
    refetch: shouldFetchAgents,
  });

  const {
    data: messageThread,
    isLoading,
    // fetchNextPage,
    hasNextPage,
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

  // const { data: getFiles } = getInfiniteFiles(
  //   'agent-files',
  //   { agent_id: agentId as string },
  //   !!agentId,
  // );

  const { mutateAsync: createAgentMutation, isLoading: createAgentLoading } =
    useMutation(createAgent);

  const { mutateAsync: updateAgentMutation, isLoading: updateAgentLoading } =
    useMutation(updateAgent);

  const { mutateAsync: deleteAgentMutation, isLoading: isDeleteLoading } =
    useMutation(deleteAgent);

  const { mutateAsync: createChatThreadMutation } =
    useMutation(createChatThread);

  const { mutateAsync: deleteReferenceMutation } = useMutation(deleteReference);
  const {
    mutateAsync: uploadReferenceMutation,
    isLoading: uploadReferenceLoading,
  } = useMutation(uploadReference);

  const {
    mutateAsync: deleteCategoryMutation,
    isLoading: deleteCategoryLoading,
  } = useMutation(deleteCategory);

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

  // const getFilesMemo = useMemo(() => {
  //   if (!getFiles) return [];

  //   const data = getFiles.pages.flatMap((queryPage) => queryPage.data);

  //   return data;
  // }, [getFiles]);

  const chatData = [...messageThreadMemo].reverse();

  const [, setMessages] = useState<IMessages[]>(chatData || []);

  // const isReferenceLinkEmpty =
  //   isReferenceLinksEmpty || agentDataMemo[0].reference_links?.length === 0;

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

  const { inView: topInview } = useInView({
    threshold: 0,
  });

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
  // const randomStringIcon = getRandomIconString();

  // const combinedKeyValuePair = Object.fromEntries(
  //   inputKey.map((key, index) => [key, inputValue[index]]),
  // );

  const combinedKeyValuePair = inputKey.map((key, index) => {
    const mode = inputMode[index] || 'shortAnswer';

    let value;
    if (mode === 'multipleChoice' && options[index]) {
      // Check if options[index] exists
      value = options[index].map((option) => ({
        value_name: option.value,
        is_used: option.value === inputValue[index],
      }));
    } else {
      value = inputValue[index] || '';
    }

    return {
      display_name: key,
      value,
      tools: inputTools ? inputTools[index] || null : null,
      mode,
    };
  });

  // const [input, setInput] = useState(combinedKeyValuePair);

  // const combinedKeyValuePairMemo = useMemo(() => {
  //   if (agentDataMemo[0]?.prompt_variables) {
  //     const combinedKeyValuePair = Object.entries(
  //       agentDataMemo[0]?.prompt_variables,
  //     ).map((_, index) => {
  //       return {
  //         display_name: inputKey[index],
  //         value: inputValue[index],
  //         tools: inputTools,
  //         // mode: index,
  //       };
  //     });
  //     return combinedKeyValuePair;
  //   }
  //   return [];
  // }, [agentDataMemo]);

  // console.log('prompt: ', agentDataMemo[0]?.prompt_variables);
  // console.log(combinedKeyValuePair);
  // console.log({ promptRef });
  // console.log({ inputValue });
  // console.log({ agentDataMemo });

  // to delete user input synchronously
  // const handleUserInputDelete = (index: number) => {
  //   // Remove the user input at the specified index
  //   const updatedInputValue = [...inputValue];
  //   updatedInputValue.splice(index, 1);

  //   const updatedInputMode = [...inputMode];
  //   updatedInputMode.splice(index, 1);
  //   setInputValue(updatedInputValue);
  //   setInputMode(updatedInputMode);
  // };

  const handleDeleteReference = (payload: {
    file_id: string;
    agent_id: string | undefined;
  }) => {
    setIsDeletingFile(true);
    deleteReferenceMutation(
      { file_id: payload.file_id, agent_id: payload.agent_id },
      {
        onSuccess: () => {
          toast({
            variant: 'success',
            title: toastLang.success,
            description: 'Reference successfully deleted!',
          });
          setFileList([]);

          setUploadRef(true);

          removeRefFileId(payload.file_id);
          removeFileIdMapEntry(payload.file_id);

          // refetchAgents().then(() => {
          //   setIsDeletingFile(false);
          // });

          if (agentStatus === 'Success') {
            if (isViewAgentClicked && isFileProgressError) {
              window.location.href = `${window.location.origin}/agents/chat?agent=instructbot&chatThreadId=${currentChatThread}&agentId=${agentId}`;
            } else {
              refetchAgents().then(() => {
                setIsDeletingFile(false);
                setIsFileProgressError(false);
              });
            }
          } else {
            queryClient.invalidateQueries(['agent_files']).then(() => {
              setIsDeletingFile(false);
            });
            setIsFileProgressError(false);
          }
        },
        onError: (error: any) => {
          console.error(error);
          setIsDeletingFile(false);
        },
      },
    );
  };

  const onSubmit = (data: FieldValues) => {
    setIsSubmitClicked(true);
    setIsUpdateButtonEnabled(false);
    setIsContentDirty(false);

    if (fileList.length > 0) {
      setUploadRef(false);
    }

    if (uploadReferenceLoading || (fileStatus !== 'Done' && isFileUploading)) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description:
          'Upload in progress! Please hold on until the file upload is complete.',
      });
      return;
    }

    const hasEmptyKeys = inputKey.some((item) => item === '');
    const hasEmptyUserInputs = inputValue.some((item) => item === '');

    if (!hasPromt) return;
    // const hasSingleOption = options.some(
    //   (optionArray) => optionArray.length === 1,
    // );

    // if (hasSingleOption) {
    //   return;
    // }

    if (hasEmptyKeys && hasEmptyUserInputs) {
      // toast({
      //   variant: 'destructive',
      //   title: toastLang.error,
      //   description: 'Please add labels and values to your user inputs',
      // });
      return;
    }

    if (hasEmptyKeys) {
      // toast({
      //   variant: 'destructive',
      //   title: toastLang.error,
      //   description: 'Please add labels to your user inputs',
      // });
      return;
    }

    if (hasEmptyUserInputs) {
      // toast({
      //   variant: 'destructive',
      //   title: toastLang.error,
      //   description: 'Please add values to your user inputs',
      // });
      return;
    }

    setisCreateClicked(true);

    const createPayload: ICreateAgentRequestPayload = {
      role: data.role,
      model: data.model,
      category_id: data.category_id || null,
      // persona_id: data.persona_id,
      prompt: promptRef?.current?.innerHTML as string,
      welcome_message: data.welcome_message,
      agent_name: autoGenerate && !isEditMode ? '' : data.agent_name,
      agent_description:
        autoGenerate && !isEditMode ? '' : data.agent_description,
      default_agent: false,
      is_public: data.is_public === 'public',
      is_clonable: data.is_clonable,
      auto_generate: autoGenerate && !isEditMode,
      avatar_link: autoGenerate ? defaultAvatar : null,
      agent_type: 'instruct_bot',
      prompt_variables: combinedKeyValuePair,
      reference_files: refFileIds,
      reference_links: data.reference_link,
      make_with_ai: {
        video: data.make_with_ai_video,
        documents: data.make_with_ai_documents,
      },
    };

    if (isEditMode) {
      updateAgentMutation(
        {
          token: {
            agent_name: data.agent_name as string,
            agent_description: data.agent_description as string,
            prompt: promptRef?.current?.innerHTML as string,
            model: data.model,
            is_public: data.is_public === 'public',
            is_clonable: data.is_clonable,
            agent_type: 'chat_bot',
            persona_id: data.persona_id,
            welcome_message: data.welcome_message as string,
            default_agent: false,
            auto_generate: autoGenerate,
            _id: agentId as string,
            role: data.role,
            prompt_variables: combinedKeyValuePair,
            reference_files: refFileIds,
            reference_links: data.reference_link,
            category_id: data.category_id || null,
            make_with_ai: {
              video: data.make_with_ai_video,
              documents: data.make_with_ai_documents,
            },
          },
        },
        {
          onSuccess: () => {
            reset(data, { keepValues: true, keepDirtyValues: false });
            setIsUpdateButtonEnabled(false);
            setIsSubmitClicked(true);

            refetchAgents();

            toast({
              variant: 'success',
              title: toastLang.success,
              description: 'Agent successfully updated',
            });
          },
          onError: (error: any) => {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: error.response?.data.message || errorLang.tryAgain,
            });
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
                setIsSubmitClicked(true);
                // refetchAgents();
                toast({
                  variant: 'success',
                  title: toastLang.success,
                  description: 'Agent successfully created!',
                });

                navigate(
                  `${MAIN_ROUTES.AGENTS.VIEW_INSTRUCT_BOT}?agent=${response._id}&thread=${res._id}`,
                );
                reset();
                setChatBotBuilderCreated(true);
              },
            },
          );
        },
        onError: (error: any) => {
          console.error(error);
        },
      });
    }
  };

  // const handleResetInput = (name?: string) => {
  //   if (hiddenFileInput && hiddenFileInput.current) {
  //     hiddenFileInput.current.value = '';
  //     const filter = fileList.filter((item) => item.name !== name);
  //     setFileList(filter.length > 0 ? filter : []);
  //     setIsFileProgressError(false);
  //     setIsFileUploading(false);
  //     setUploadRef(true);
  //   }
  // };

  const handleClick = () => {
    if (agentStatus !== 'Success' && isEditMode) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: `Agent creation in progress. Please hold on before uploading your files.`,
      });
    } else if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  const handleDeleteCategory = (id: string) => {
    deleteCategoryMutation(
      { category_id: id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['category']);
          refetchCategory();
          toast({
            variant: 'success',
            title: toastLang.success,
            description: toastLang.description(
              `deleted ${currentCategory?.category_name}!`,
            ),
          });
          setOpenDeleteCategory(false);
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

  const div = document.createElement('div');
  div.innerHTML = promptRef.current?.innerHTML || '';

  // Iterate over all child nodes and extract text content
  const extractTextContent = (node: Node, inputKeys: string[]): string => {
    let textContent = '';
    let keyIndex = 0;

    const traverse = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        textContent += node.textContent;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.nodeName === 'SPAN' && keyIndex < inputKeys.length) {
          const key = inputKeys[keyIndex];
          textContent += `{{${key}}}`;
          keyIndex++;
        } else {
          node.childNodes.forEach(traverse); // Recursive call for child nodes
        }
      }
    };

    traverse(node);

    return textContent;
  };

  const inputKeys = inputKey.map((key, index) => key || `userInput${index}`);
  const textContent = extractTextContent(div, inputKeys);

  const handleTestPromptSubmit = () => {
    setBotResponse('');
    setResponse(true);

    let videoIndexCounter = 0;
    let fileIndexCounter = 0;

    if (getValues('role') !== '' && promptRef?.current?.innerText !== '') {
      const formData = new FormData();
      const promptVariables = inputKey.map((key, index) => {
        const count = inputKey.slice(0, index).filter((k) => k === key).length;

        const modifiedKey = count > 0 ? `${key}_${count}` : key;

        const validVids = modalLang.uploadVideo.validVids
          .split(', ')
          .map((ext) => ext.trim());
        const filetype = convertMimeToExtension(fileAttachment[index]?.type);
        const isValidVid = validVids.includes(filetype);

        const variable = {
          value: inputValue[index],
          tool: inputTools?.[index] || null,
          mode: inputMode[index],
          fileIndex:
            !isValidVid && inputMode[index] === 'fileUpload'
              ? fileIndexCounter++
              : null,
          videoIndex:
            isValidVid && inputMode[index] === 'fileUpload'
              ? videoIndexCounter++
              : null,

          isVideo: isValidVid,
        };

        if (
          inputMode[index] === 'multipleChoice' &&
          Array.isArray(inputValue[index])
        ) {
          // Filter out only the options with is_used set to true
          const options = inputValue[index];
          const selectedOptions = Array.isArray(options)
            ? options.filter((option) => option.is_used)
            : [];

          if (selectedOptions.length > 0) {
            variable.value = selectedOptions[0].value_name;
          }
        }

        return { [modifiedKey]: variable };
      });

      Array.from(fileAttachment).forEach((file) => {
        if (file && !file.type.startsWith('video/')) {
          formData.append('files', file);
        }
      });

      formData.append('videos', s3url as any);

      formData.append('role', getValues('role'));
      formData.append('instructions', textContent);
      formData.append('prompt_variables', JSON.stringify(promptVariables));
      // formData.append('file', binaryFile as any);

      const referenceLinks = getValues('reference_link');
      const referenceLinksArray = Array.isArray(referenceLinks)
        ? referenceLinks
        : [referenceLinks];

      // const selectedFocus = referenceLinksArray.map((link) =>
      //   getHostname(link),
      // );

      if (referenceLinks.length > 0) {
        referenceLinksArray.forEach((link) => {
          formData.append('reference_link', link);
        });

        // selectedFocus.forEach((focus) => {
        //   formData.append('selected_focus', focus);
        // });
      } else {
        formData.append('reference_links', 'null');
      }

      formData.append('reference_files', refFileIds as any);

      formData.append('access_token', user?.token as string);

      formData.append('user_id', user?._id);

      xhr.open('POST', BUBOY.AGENTS.LLM.TEST_PROMPT);
      setIsBotTyping(true);

      setMessages([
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

      xhr.onprogress = () => {
        if (xhr.status >= 500) {
          setIsBotTyping(false);
          setBotResponse('');
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: xhr.statusText || errorLang.tryAgain,
            duration: 2500,
          });

          return;
        }

        if (xhr.status >= 400) {
          const parse: { message: string; data: []; success: boolean } =
            JSON.parse(xhr.responseText);
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: xhr.statusText || parse.message || errorLang.tryAgain,
            duration: 2500,
          });
          setIsBotTyping(false);
          return;
        }

        if (xhr.responseText.includes('{"data": [')) {
          // const splitText = xhr.responseText.split('}{');
          // const cleanText = splitText.map((item) =>
          //   item
          //     .replace(`"content": "`, '')
          //     .replace(/"$/, '')
          //     .replace('{', '')
          //     .replace('}', '')
          //     .replace('\\"', '"')
          //     .replace('\\n\\n', '\n\n')
          //     .replace('\\n', '\n'),
          // );
          // const finalText = cleanText.join('').replace(/"$/, '');
          // const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          //   return String.fromCharCode(parseInt(p1, 16));
          // });

          // const index = joinText.indexOf('"data": [');

          // // If the specified text is found, remove characters starting from that position
          // if (index !== -1) {
          //   setBotResponse(joinText.substring(0, index));
          // }

          // // If the specified text is not found, return the original string

          setIsBotTyping(false);
          setResponse(false);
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

      // xhr.onerror = () => {
      //   setIsPromptError(true);
      // };

      xhr.send(formData);
    } else {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: errorLang.fillRequiredFields,
      });
    }
  };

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
          window.location.href = MAIN_ROUTES.AGENTS.INSTRUCT_CHAT;
          setCurrentChatThread('');
          setMessages([]);
          queryClient.invalidateQueries(['agents_user_all']);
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

  const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = e.target;
    if (!files) return;

    const oversizedFiles = Array.from(files).filter(
      (file) => file.size / 1024 / 1024 > MAX_FILE_SIZE_MB,
    );
    if (oversizedFiles.length > 0) {
      setFileErrorMessage(
        `Some file/s are too large. Please select files smaller than ${MAX_FILE_SIZE_MB}MB.`,
      );
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Some file/s are too large. Please select files smaller than ${MAX_FILE_SIZE_MB}MB.`,
      });
      return;
    }

    handleSelectFile(e);
    setFileList(Array.from(files));
  };

  const handleUploadReference = (payload: {
    file: File[];
    agent_id: string | undefined;
  }) => {
    setIsFileUploading(true);
    setIsFileProgressError(false);
    uploadReferenceMutation(
      { file: payload.file, agentId: payload.agent_id },
      {
        onSuccess: (uploadRefs) => {
          // const refFile = uploadRefs.data.map(
          //   (data: any) => data._id,
          // ) as string[];
          // setRefFileIds(refFile);

          const newFileIdMap: { [key: string]: string } = {};
          uploadRefs.data.forEach((data: any) => {
            newFileIdMap[data.file_name] = data._id;
          });
          setFileIdMap(newFileIdMap);
          const fileIds = Object.values(newFileIdMap);
          setRefFileIds(fileIds);
        },
        onError: () => {
          // toast({
          //   variant: 'destructive',
          //   title: toastLang.error,
          //   description: `Unable to upload file `,
          // });
          setIsFileUploading(false);
          setIsFileProgressError(true);
          setRefFileIds([]);
          // setFileList([]);
        },
      },
    );
  };

  const handleDeletionsAndNavigate = async () => {
    if (isFileProgressError) {
      setIsViewAgentClicked(true);
      fileList?.map(async (item: File) => {
        const fileIds = fileIdMap[item.name];
        await handleDeleteReference({
          agent_id: agentId || undefined,
          file_id: fileIds,
        });
      });
    } else {
      window.location.href = `${window.location.origin}/agents/chat?agent=instructbot&chatThreadId=${currentChatThread}&agentId=${agentId}`;
    }
  };

  const handlePreview = () =>
    agentDataMemo.map((item: IAgent) => {
      setModalConfig({
        modalChildren: <BotModal selectedAgentInstruct={item} />,
        modalClass: 'w-auto p-8 mx-10 overflow-hidden',
        modalOpen: true,
      });
    });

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

  const validateText = async (value: string) => {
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

  const removeFileExtension = (fileName: string) => {
    return fileName.replace(/\.[^/.]+$/, '');
  };

  const isLinkValid = (url: string) => LINK_REGEX.test(url);

  const handleCategory = () => {
    setModalConfig({
      modalOpen: true,
      modalChildren: (
        <CreateCategoryModalContent
          refetch={refetchCategory}
          onClose={closeModal}
        />
      ),
      modalClass: 'w-[37.5rem] px-8 py-6',
    });
  };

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

  const initialValues = useRef<FormValues | null>(null);

  useEffect(() => {
    if (isEditMode && agentDataMemo.length > 0 && promptRef?.current) {
      const initialData = {
        prompt: agentDataMemo[0].prompt,
        welcome_message: agentDataMemo[0].welcome_message,
        agent_name: agentDataMemo[0].agent_name,
        agent_description: agentDataMemo[0].agent_description,
        is_public: agentDataMemo[0].is_public ? 'public' : 'private',
        is_clonable: agentDataMemo[0].is_clonable,
        model: agentDataMemo[0].model,
        category_id: agentDataMemo[0].agent_category[0]?._id?.$oid,
        role: agentDataMemo[0].role as string,
        reference_file: undefined,
        reference_link: agentDataMemo[0].reference_links || [],
        make_with_ai_video: agentDataMemo[0]?.make_with_ai?.video,
        make_with_ai_documents: agentDataMemo[0]?.make_with_ai?.documents,
      };

      initialValues.current = initialData; // Save the initial values
      reset(initialData);
      // setValue('prompt', agentDataMemo[0].prompt);
      // setValue('welcome_message', agentDataMemo[0].welcome_message);
      // setValue('agent_name', agentDataMemo[0].agent_name);
      // setValue('agent_description', agentDataMemo[0].agent_description);
      // setValue('is_public', agentDataMemo[0].is_public ? 'public' : 'private');
      // setValue('is_clonable', agentDataMemo[0].is_clonable);
      // setValue('role', agentDataMemo[0].role as string);
      // setValue('model', agentDataMemo[0].model);
      setAgentStatus(agentDataMemo[0].status);
      const promptVariables = agentDataMemo[0]?.prompt_variables || [];
      const inputKeys = promptVariables.map(
        (variable) => variable.display_name || '',
      );
      const inputValues = promptVariables.map(
        (variable) => variable.value || '',
      );
      const inputTools = promptVariables.map(
        (variable) => variable.tools || '',
      );
      const inputModes = promptVariables.map(
        (variable) => variable.mode || 'shortAnswer',
      );
      setInputKey(inputKeys);
      setInputValue(inputValues);
      setInputTools(inputTools);
      setInputMode(inputModes);

      promptVariables.forEach((variable, index) => {
        if (variable.mode === 'multipleChoice' && variable.value) {
          const options = variable.value as {
            value_name: string;
            is_used: boolean;
          }[];
          const mappedOptions = options.map((option, optionIndex) => ({
            id: optionIndex + 1,
            label: `Add user input option ${optionIndex + 1} (default)`,
            value: option.value_name,
          }));

          setOptions(index, mappedOptions);
        }
      });

      setIsPublic(getValues('is_public'));

      // const referenceLinks = agentDataMemo[0].reference_links;

      // if (referenceLinks !== undefined) {
      //   setValue('reference_link', referenceLinks);
      // }
      // const mappedOptions = promptVariables.map((variable) => {
      //   if (variable.mode === 'multipleChoice') {
      //     const multipleChoiceValue = variable.value as {
      //       value_name: string;
      //       is_used: boolean;
      //     }[];
      //     return multipleChoiceValue.map((value) => ({
      //       value_name: value.value_name || '',
      //       is_used: value.is_used || false,
      //     }));
      //   }
      //   return [];
      // });

      // mappedOptions.forEach((options, index) => {
      //   setOptions(index, options);
      // });

      // Configure DOMPurify to allowlist the contenteditable attribute
      const config = {
        ALLOWED_ATTR: ['contenteditable', 'class', 'id'],
      };

      // Sanitize and set the HTML content using DOMPurify
      const sanitizedHTML = DOMPurify.sanitize(agentDataMemo[0].prompt, config);
      promptRef.current.innerHTML = sanitizedHTML;
    } else {
      // to clear values when accesing other tabs/page
      clearInputKeyandValue();
    }

    // Update other fields as needed
  }, [agentData, promptRef, reset]);

  useEffect(() => {
    setIsUpdateButtonEnabled(isDirty);
  }, [isDirty]);

  // const formValues = watch();

  // useEffect(() => {
  //   const checkFormChanged = () => {
  //     if (!initialValues.current) return false;
  //     return Object.keys(initialValues.current).some(
  //       (key) =>
  //         formValues[key as keyof FormValues] !==
  //         initialValues.current![key as keyof FormValues],
  //     );
  //   };

  //   setIsUpdateButtonEnabled(checkFormChanged());
  // }, [formValues]);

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
    if (chatRef && isBotTyping) {
      scrollToBottom(chatRef);
    }
  }, [scrollToBottom, isBotTyping]);

  useEffect(() => {
    if (topInview) {
      if (chatRef && chatRef.current) {
        setTimeout(() => {
          if (chatRef && chatRef.current) {
            chatRef.current.scrollTop = 10;
          }
        }, 0);
      }
    }
  }, [topInview, chatRef, hasNextPage]);

  useEffect(() => {
    const handleUpload = async () => {
      const nonVideoFiles = fileList.filter((file) => {
        const extension = file.name.split('.').pop(); // Get the file extension
        if (extension) {
          return ![
            'mp3',
            'mp4',
            'mov',
            'flv',
            'aac',
            'm4a',
            'm4v',
            'avi',
            'ogg',
            'ogv',
            'wav',
            'webm',
            'wmv',
          ].includes(extension.toLowerCase());
        }
        return true;
      });

      if (nonVideoFiles.length > 0) {
        handleUploadReference({
          file: nonVideoFiles,
          agent_id: agentId || undefined,
        });
        setUploadRef(false);
      }
    };

    // Check if fileList has changed and call handleUploadReference
    if (fileList.length > 0 && uploadRef) {
      handleUpload();
      setUploadRef(false);
    }
  }, [fileList]);

  useEffect(() => {
    if (agentDataMemo.length > 0 && agentDataMemo[0].reference_files) {
      const refFileId = agentDataMemo[0].reference_files.map(
        (item) => item._id,
      );
      setRefFileIds(refFileId);
    }

    if (agentDataMemo.length > 0 && agentDataMemo[0]._id) {
      setAgentId(agentDataMemo[0]._id);
    }
  }, [agentDataMemo]);

  useEffect(() => {
    if (!isEditMode) {
      setIsPublic(getValues('is_public'));
    }
  }, []);

  if (isError || agentIsError || messageThreadError || agentError) {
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
    <div className="flex pb-0 m-0 ">
      {/* Create Form */}
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel className="min-w-[450px]">
          <div className="px-4 pt-4 pb-3 col-span-2 flex-1 bg-input-background gap-4 flex flex-col h-[calc(100vh-130px)] border-b border-stroke-card scrollbar">
            <div className="flex items-center justify-between">
              <Flex variant="startCentered" className="gap-3">
                <Heading className="font-bold" level={4}>
                  {myAgentsLang.createInstructbotTitle}
                </Heading>
                <p className="text-xs border-[#1462EC] border-2 bg-[#E6ECFC] text-[#1462EC] px-2 py-0.5 rounded-md">
                  Instruct
                </p>
              </Flex>

              {/* <Avatar className="w-10 h-10">
            <AvatarImage
              src={
                agentDataMemo.length > 0
                  ? agentDataMemo[0].avatar || ''
                  : getRandomIconString()?.s3_link
              }
            />
            <AvatarFallback className="flex items-center justify-center w-full bg-white border">
              <User height={16} width={16} />
            </AvatarFallback>
          </Avatar> */}
              <Avatar className="flex-shrink-0 w-10 h-10">
                <AvatarImage
                  src={
                    agentDataMemo.length > 0 && isEditMode
                      ? agentDataMemo[0].avatar || ''
                      : defaultAvatar
                  }
                  className="rounded-full"
                />
                <AvatarFallback className="flex items-center justify-center w-10 h-10 bg-white border rounded-full border-black/30">
                  <Icon icon="svg-spinners:3-dots-fade" />
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex items-center justify-between">
              <Flex className="gap-3">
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
                      <SelectTrigger className="w-auto gap-2 p-2 m-0 text-xs text-text-paragraph border-stroke-card">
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

                {user?.account_type === 'admin' && (
                  <div className="grid items-center w-full gap-2">
                    <Controller
                      name="category_id"
                      control={control}
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger
                            className={cn(
                              'w-full max-w-[160px] m-0 gap-2 p-2 focus:ring-0 focus:outline-0 text-text-paragraph border-stroke-card',
                              errors.category_id &&
                                'border border-red-500 focus:ring-red-500',
                            )}
                            onClick={() => setIsSelectOpen(!isSelectOpen)}
                          >
                            <SelectValue placeholder="Select category">
                              {field.value
                                ? categoryDataMemo.find(
                                    (item) => item?._id === field.value,
                                  )?.category_name || 'Select category'
                                : 'Select category'}
                            </SelectValue>
                          </SelectTrigger>
                          {!isSelectOpen && (
                            <SelectContent
                              align="start"
                              className="h-[300px]"
                              ref={categoryRef}
                            >
                              <Button
                                id="create-new-button-instructbot"
                                size="sm"
                                variant="ghost"
                                className="w-full p-2 bg-home-card hover:bg-stroke-card"
                                onClick={() => {
                                  handleCategory();
                                  setIsEditCategory(false);
                                  setCurrentCategory({
                                    _id: '',
                                    category_name: '',
                                    created_by: '',
                                    updated_by: null,
                                    date_created: '',
                                    date_updated: null,
                                  });
                                  setIsSelectOpen(false);
                                }}
                              >
                                <p className="flex items-center justify-between text-sm duration-300 rounded-sm text-text-paragraph">
                                  Create new{' '}
                                  <Plus className="w-4 aspect-square" />
                                </p>
                              </Button>

                              {categoryDataMemo &&
                                categoryDataMemo.length > 0 &&
                                categoryDataMemo.map((item) => (
                                  <div className="relative group">
                                    <SelectItem
                                      data-persona={`create-instruct-${item.category_name}`}
                                      key={item._id}
                                      value={item._id}
                                      className="text-sm rounded-md cursor-pointer"
                                      id={item.category_name
                                        .toLowerCase()
                                        .replace(' ', '-')}
                                    >
                                      {ellipseText(item.category_name, 12)}

                                      {/* Edit and Delete buttons */}
                                    </SelectItem>

                                    <div className="absolute top-0 right-0 flex items-center mt-2 mr-2 space-x-1 bg-gray-200 rounded-md opacity-0 group-hover:opacity-100">
                                      <Button
                                        id="edit-button-instructbot"
                                        variant="ghost"
                                        className="flex items-center justify-center w-5 h-5 p-0 pointer-events-auto "
                                        onClick={() => {
                                          handleCategory();
                                          setCurrentCategory(item);
                                          setIsEditCategory(true);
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
                                        id="delete-category-button-instructbot"
                                        variant="ghost"
                                        className="flex items-center justify-center w-5 h-5 p-0 "
                                        onClick={() => {
                                          setOpenDeleteCategory(true);
                                          setCurrentCategory(item);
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
                                  </div>
                                ))}
                            </SelectContent>
                          )}
                        </Select>
                      )}
                    />
                    {errors.category_id && (
                      <span className="text-xs text-red-500">
                        {errors.category_id.message}
                      </span>
                    )}
                  </div>
                )}
              </Flex>

              <div className="flex items-center justify-end">
                <Button
                  id="tags-button-instructbot"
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
                    className={cn(
                      'text-[#64748B]',
                      isEditMode && 'text-icon-main',
                    )}
                  />
                </Button>
                <Button
                  id="share-button-instructbot"
                  variant="ghost"
                  className="p-1 h-fit w-fit"
                  disabled={
                    !isChatBotBuilderCreated ||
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
                    className={cn(
                      'text-[#64748B]',
                      isEditMode && 'text-icon-main',
                    )}
                  />
                </Button>
                <Button
                  id="delete-button-instructbot"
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
                  <DeleteOutlined className="w-4 h-4 text-icon-main" />
                </Button>
              </div>
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-6 text-text-paragraph">
                <div className="grid items-center w-full gap-2">
                  <Controller
                    disabled={agentStatus !== 'Success' && isEditMode}
                    name="role"
                    rules={{
                      required: 'This field is required',
                      validate: validateInputs,
                    }}
                    control={control}
                    render={({ field }) => (
                      <>
                        <Flex variant="betweenCentered">
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="role"
                              className="flex items-center w-full gap-2"
                            >
                              Role{' '}
                            </Label>
                            <HoverCard>
                              <HoverCardTrigger asChild>
                                <div>
                                  <InfoCircleFilled
                                    height={16}
                                    width={16}
                                    color="#033158"
                                    className="cursor-pointer"
                                  />
                                </div>
                              </HoverCardTrigger>
                              <HoverCardContent
                                className="text-xs font-normal w-80"
                                align="start"
                              >
                                {createAgentsLang.role}
                              </HoverCardContent>
                            </HoverCard>
                          </div>

                          {/* <button
                            className="z-10"
                            onClick={() => setIsRoleVisible((prev) => !prev)}
                          >
                            {isRoleVisible ? (
                              <MdKeyboardArrowUp size={18} />
                            ) : (
                              <MdKeyboardArrowDown size={18} />
                            )}
                          </button> */}
                        </Flex>
                        <motion.div
                        // initial={{ opacity: 0, y: -40 }}
                        // animate={{
                        //   opacity: isRoleVisible ? 1 : 0,
                        //   y: isRoleVisible ? 0 : -40,
                        // }}
                        // exit={{ opacity: 0, y: -40 }}
                        // transition={{ duration: 0.3 }}
                        // style={{ overflow: 'hidden' }}
                        >
                          <>
                            <Textarea
                              className={cn(
                                'resize-none scrollbar ',
                                errors.role &&
                                  'border border-red-500 focus-visible:ring-red-500',
                              )}
                              id="role"
                              placeholder="Describe what your instruct agent does and how it does it."
                              rows={3}
                              {...field}
                            />
                            {errors.role && (
                              <span className="text-xs text-red-500">
                                {errors.role.message}
                              </span>
                            )}
                          </>
                        </motion.div>
                      </>
                    )}
                  />
                </div>
                {/* CUSTOM TEXT AREA HERE */}

                <ContentEditable
                  hasPromt={hasPromt}
                  setHasPromt={setHasPromt}
                  promptRef={promptRef}
                  value={
                    agentDataMemo.length > 0 && isEditMode
                      ? agentDataMemo[0].prompt
                      : undefined
                  }
                  agentStatus={agentStatus}
                  isEditMode={isEditMode}
                />

                {/* <div className="grid items-center w-full gap-2">
              <Controller
                name="persona_id"
                rules={{ required: 'This field is required' }}
                control={control}
                render={({ field }) => (
                  <>
                    <Label htmlFor="persona">Persona</Label>

                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger
                        className={cn(
                          'w-auto max-w-[184px] m-0 gap-2 p-2 text-xs',
                          errors.persona_id &&
                            'border border-red-500 focus:ring-red-500',
                        )}
                      >
                        <SelectValue placeholder="Select Persona" />
                      </SelectTrigger>
                      <SelectContent align="start">
                        <Button
                          id="create-new-persona-btn"
                          variant="ghost"
                          className="w-full px-2"
                          onClick={() => {
                            handlePersona();
                            setIsEditPersona(false);
                            setCurrentPersona(undefined);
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
                                id={`create-instructbot-${item._id}-${item.persona_name}`}
                                data-persona={`create-instructbot-${item.persona_name}`}
                                key={item._id}
                                value={item._id}
                                className="rounded-md "
                              >
                                {item.persona_name}
                              </SelectItem>
                              {!item.is_default && (
                                <div
                                  className={cn(
                                    ' opacity-0 group-hover:opacity-100 absolute top-0 right-0 mt-2 mr-2 flex space-x-2 items-center',
                                  )}
                                >
                                  <Button
                                    variant="ghost"
                                    className="flex items-center justify-center w-5 h-5 p-0 pointer-events-auto "
                                    onClick={() => {
                                      setCurrentPersona(item);
                                      setIsEditPersona(true);
                                      handlePersona();
                                    }}
                                  >
                                    <Edit3
                                      height={14}
                                      width={14}
                                      color="black"
                                    />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    className="flex items-center justify-center w-5 h-5 p-0 "
                                    onClick={() => {
                                      setOpenDeletePersona(true);
                                      setCurrentPersona(item);
                                    }}
                                  >
                                    <DeleteOutlined
                                      height={14}
                                      width={14}
                                      color="black"
                                    />
                                  </Button>
                                </div>
                              )}
                            </div>
                          ))}
                      </SelectContent>
                    </Select>
                  </>
                )}
              />
              {errors.persona_id && (
                <span className="text-red-500 text-xxs">
                  {errors.persona_id.message}
                </span>
              )}
            </div> */}

                <div className="grid items-center w-full">
                  <Controller
                    name="reference_file"
                    control={control}
                    render={() => (
                      <>
                        <Label
                          htmlFor="persona"
                          className="flex items-center w-full gap-2"
                        >
                          Reference Files
                          <HoverCard>
                            <HoverCardTrigger asChild>
                              <div>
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
                              {createAgentsLang.reference}
                            </HoverCardContent>
                          </HoverCard>
                        </Label>

                        <Button
                          id="upload-button-instructbot"
                          type="button"
                          variant="outline"
                          onClick={() => handleClick()}
                          icon={<AiOutlinePlus className="text-base" />}
                          className="mt-2 w-fit border-stroke-card"
                          disabled={
                            (isEditMode &&
                              agentDataMemo.length > 0 &&
                              agentDataMemo[0].reference_files.length > 0) ||
                            fileList.length > 0 ||
                            (isCreateClicked && agentStatus !== 'Success')
                          }
                        >
                          Upload
                        </Button>
                        <Input
                          id="file-input-instructbot"
                          type="file"
                          multiple
                          onChange={(e) => {
                            handleSelectFiles(e);
                          }}
                          value=""
                          ref={hiddenFileInput}
                          className="hidden"
                        />

                        {/* {getFilesMemo.length > 0 && (
                          <div className="relative flex flex-wrap w-full gap-2 mt-2">
                            {getFilesMemo.map((item) => (
                              <div
                                key={`upload-file-card-${item._id}`}
                                className="grid gap-1 p-2 border bg-white border-stroke-card rounded-md w-[300px]"
                              >
                                <div className="flex items-center gap-2">
                                  <span>{getFileTypeIcon(item.file_name)}</span>
                                  <div className="relative flex flex-col w-full text-xs font-semibold">
                                    <p className="break-all line-clamp-1">
                                      {removeFileExtension(item.file_name)}
                                    </p>
                                    <p className="flex items-center w-auto">
                                      <span className="text-xs font-normal uppercase">
                                        {item.file_type}
                                      </span>
                                      <Dot />
                                      <span className="text-xs font-normal">
                                        {bytesToMB(item.file_size)} mb
                                      </span>
                                    </p>
                                  </div>
                                  <div
                                    className={`${isDeletingFile && 'pointer-events-none opacity-50'} cursor-pointer`}
                                    onClick={() =>
                                      handleDeleteReference({
                                        file_id: item._id,
                                        agent_id:
                                          item.agent_id || agentId || '',
                                      })
                                    }
                                  >
                                    <IoClose
                                      size={20}
                                      className="text-textPrimary-400/60"
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )} */}

                        {agentDataMemo.length > 0 &&
                          agentDataMemo[0].reference_files.length > 0 && (
                            <div className="relative flex flex-wrap w-full gap-2 mt-2">
                              {agentDataMemo[0].reference_files.map((item) => (
                                <div
                                  key={`upload-file-card-${item._id}`}
                                  className="grid gap-1 p-2 border bg-home-card border-stroke-card rounded-md w-[300px]"
                                >
                                  <div className="flex items-center gap-2">
                                    <span>
                                      {getFileTypeIcons(item.file_name!)}
                                    </span>
                                    <div className="relative flex flex-col w-full text-xs font-semibold">
                                      <p className="break-all line-clamp-1">
                                        {removeFileExtension(item.file_name)}
                                      </p>
                                      <p className="flex items-center w-auto">
                                        <span className="text-xs font-normal uppercase">
                                          {item.file_type}
                                        </span>
                                        <Dot />
                                        <span className="text-xs font-normal">
                                          {bytesToMB(item.file_size)} mb
                                        </span>
                                      </p>
                                    </div>
                                    <div
                                      className={`${isDeletingFile && 'pointer-events-none opacity-50'} cursor-pointer`}
                                      onClick={() =>
                                        handleDeleteReference({
                                          file_id: item._id,
                                          agent_id:
                                            item.agent_id || agentId || '',
                                        })
                                      }
                                    >
                                      <IoClose
                                        size={20}
                                        className="text-textPrimary-400/60"
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                      </>
                    )}
                  />
                  {fileList.length > 0 && (
                    <div
                      className={`${agentDataMemo.length > 0 && agentDataMemo[0].reference_files.length > 0 && 'hidden'} flex flex-wrap gap-x-1 w-full relative`}
                    >
                      {fileList?.map((item: File) => {
                        const fileIds = fileIdMap[item.name];
                        return (
                          <FileUploadCards
                            key={fileIds}
                            item={item}
                            // handleResetInput={handleResetInput}
                            fileId={fileIds}
                            // refetch={isEditMode ? refetchAgents : undefined}
                            handleDelete={() =>
                              handleDeleteReference({
                                agent_id: agentId || undefined,
                                file_id: fileIds,
                              })
                            }
                          />
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid items-center w-full gap-2 ">
                  <Controller
                    name="reference_link"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Flex variant="betweenCentered">
                          <div className="flex items-center gap-2">
                            <Label htmlFor="link">Reference Link</Label>
                            <HoverCard>
                              <HoverCardTrigger asChild>
                                <div>
                                  <InfoCircleFilled
                                    height={16}
                                    width={16}
                                    color="#033158"
                                    className="cursor-pointer"
                                  />
                                </div>
                              </HoverCardTrigger>
                              <HoverCardContent
                                className="text-xs font-normal w-80"
                                align="start"
                              >
                                {createAgentsLang.reference_link}
                              </HoverCardContent>
                            </HoverCard>
                          </div>
                        </Flex>
                        <div className="relative w-full">
                          {!isReferenceLinksEmpty && (
                            <div className="absolute z-10 flex items-end justify-end right-2">
                              <Button
                                id="close-reference-button-instructbot"
                                variant="ghost"
                                className="px-2 rounded-full hover:bg-transparent"
                                onClick={() => {
                                  field.onChange([]);
                                  setIsReferenceLinkEmpty(true);
                                  setIsLinkInvalid(false);
                                }}
                              >
                                <IoClose size={18} />
                              </Button>
                            </div>
                          )}
                          <Input
                            id="reference-link"
                            placeholder="Paste your link"
                            {...field}
                            className={cn(
                              'truncate m-0.5 w-[99.5%] pr-10 bg-background-main',
                              {
                                'border border-red-500 focus-visible:ring-red-500 text-primary-500':
                                  isLinkInvalid && !isReferenceLinksEmpty,
                              },
                            )}
                            onChange={(e) => {
                              const { value } = e.target;
                              field.onChange(e);
                              setIsReferenceLinkEmpty(
                                e.target.value.trim() === '',
                              );
                              const isValid = isLinkValid(e.target.value);
                              setIsLinkInvalid(!isValid);
                              if (isValid) {
                                setSelectedFocus(getHostname(value));
                              }
                            }}
                            onKeyDown={(event) => {
                              const inputElement =
                                event.target as HTMLInputElement;
                              // Check if the pressed key is the spacebar and if the input is empty
                              if (
                                event.key === ' ' &&
                                !inputElement.value.trim()
                              ) {
                                // Prevent the default behavior of the spacebar key
                                event.preventDefault();
                              }
                            }}
                          />
                          {isLinkInvalid && !isReferenceLinksEmpty ? (
                            <p className="text-sm pl-1 mt-1.5 text-primary-500">
                              Invalid Link
                            </p>
                          ) : (
                            <p className="text-sm pl-1 mt-1.5 text-textPrimary-400/80">
                              Paste link from YouTube, Arxiv, TikTok, or Reddit.
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  />
                </div>

                {user?.account_type === 'admin' && (
                  <div className="flex flex-col gap-3">
                    <Controller
                      name="make_with_ai_video"
                      control={control}
                      render={({ field }) => (
                        <div className="flex flex-col gap-3">
                          <p className="text-sm font-medium">
                            Include in Make With AI
                          </p>
                          <Flex className="items-center gap-2">
                            <Checkbox
                              id="make-with-ai-video"
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                            <p className="text-sm">Make with AI Video/Audio</p>
                          </Flex>
                        </div>
                      )}
                    />

                    <Controller
                      name="make_with_ai_documents"
                      control={control}
                      render={({ field }) => (
                        <Flex className="items-center gap-2">
                          <Checkbox
                            id="make-with-ai-documents"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                          <p className="text-sm">Make with AI Documents</p>
                        </Flex>
                      )}
                    />
                  </div>
                )}

                {/* <div className="grid items-center w-full gap-2">
              <Controller
                name="prompt"
                rules={{ required: 'This field is required' }}
                control={control}
                render={({ field }) => (
                  <ContentEditable
                    valueField={field.value}
                    promptRef={promptRef}
                    value={
                      agentDataMemo.length > 0 && isEditMode
                        ? agentDataMemo[0].prompt
                        : undefined
                    }
                  />
                )}
              />
              {errors.prompt && (
                <span className="text-red-500 text-xxs">
                  {errors.prompt.message}
                </span>
              )}
            </div> */}

                <div className="grid items-center w-full gap-2">
                  <Controller
                    name="welcome_message"
                    rules={
                      autoGenerate
                        ? {}
                        : {
                            required: 'This field is required',
                            validate: validateInputs,
                          }
                    }
                    control={control}
                    disabled={isEditMode ? false : autoGenerate}
                    render={({ field }) => (
                      <>
                        <Label
                          htmlFor="intro-message"
                          className="flex items-center justify-between w-full"
                        >
                          Intro Message{' '}
                          <div className="flex items-center gap-2 text-xs">
                            <Switch
                              checked={autoGenerate}
                              onCheckedChange={(checked) => {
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
                                setAutoGenerate(checked);
                              }}
                            />{' '}
                            Auto-generate
                          </div>
                        </Label>
                        <Textarea
                          id="intro-message"
                          placeholder="Enter your intro message"
                          rows={5}
                          className={cn(
                            'resize-none scrollbar bg-background-main',
                            errors.welcome_message &&
                              !autoGenerate &&
                              'border border-red-500 focus-visible:ring-red-500',
                            autoGenerate && 'pointer-events-none opacity-50',
                          )}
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
                    disabled={isEditMode ? false : autoGenerate}
                    render={({ field }) => (
                      <>
                        <Label htmlFor="name">Agent name</Label>
                        <Input
                          id="name"
                          placeholder="Enter your agent name"
                          disabled={isEditMode ? false : autoGenerate}
                          {...field}
                          className={cn(
                            'truncate bg-background-main',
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
                        onValueChange={(value) => {
                          setIsPublic(value);
                          field.onChange(value);
                        }}
                        value={field.value}
                      >
                        <SelectTrigger
                          disabled={user?.account_type !== 'admin'}
                          className="w-[86px] m-0 gap-2 px-2 py-0.5 text-xs"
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
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          backgroundBlue={true}
                          disabled={
                            (isEditMode && agentDataMemo[0]?.default_agent) ||
                            isPublic === 'private'
                          }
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
                          <HoverCardContent className="w-[340px]" align="start">
                            {createAgentsLang.clonable}
                          </HoverCardContent>
                        </HoverCard>
                      </div>
                    )}
                  />
                </div>
              </div>
              <div className="fixed left-44 bottom-[22px]">
                {isEditMode ? (
                  <Button
                    id="update-button-instructbot"
                    onClick={(e) => {
                      {
                        fileList?.map((item: File) => {
                          const fileIds = fileIdMap[item.name];
                          if (isFileProgressError) {
                            handleDeleteReference({
                              agent_id: agentId || undefined,
                              file_id: fileIds,
                            });
                          }
                        });
                      }
                      if (isLinkInvalid) {
                        toast({
                          variant: 'destructive',
                          title: toastLang.error,
                          description: 'The link you entered is invalid',
                        });
                        e.preventDefault();
                      }
                      if (inputValue.length) {
                        inputValue.map((value) => {
                          if (value === '') {
                            setHasPromt(false);
                            return;
                          }

                          setHasPromt(true);
                        });

                        return;
                      }
                      setHasPromt(false);
                    }}
                    variant="default"
                    loading={createAgentLoading || updateAgentLoading}
                    className={`${JSON.stringify(combinedKeyValuePair) !== JSON.stringify(agentDataMemo[0]?.prompt_variables) || isUpdateButtonEnabled || isContentDirty ? 'bg-primary-500 cursor-pointer' : 'bg-primary-500/50 pointer-events-none'} `}
                    disabled={updateAgentLoading || createAgentLoading}
                  >
                    Update
                  </Button>
                ) : (
                  <Button
                    id="create-agent-button-instructbot"
                    onClick={(e) => {
                      if (isFileProgressError) {
                        toast({
                          variant: 'destructive',
                          title: toastLang.error,
                          description:
                            'Please delete the file before creating agent',
                        });
                        e.preventDefault();
                      }
                      if (isLinkInvalid) {
                        toast({
                          variant: 'destructive',
                          title: toastLang.error,
                          description: 'The link you entered is invalid',
                        });
                        e.preventDefault();
                      }

                      if (inputValue.length) {
                        inputValue.map((value) => {
                          if (value === '') {
                            setHasPromt(false);
                            return;
                          }

                          setHasPromt(true);
                        });

                        return;
                      }
                      setHasPromt(false);
                    }}
                    variant="default"
                    loading={createAgentLoading || updateAgentLoading}
                    disabled={
                      !isDirty ||
                      !dirtyFields ||
                      createAgentLoading ||
                      updateAgentLoading ||
                      isCreateClicked ||
                      inputValue.length === 0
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
              id="cancel-button-instructbot"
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
              id="view-agent-instructbot"
              type="button"
              variant="outline"
              className={cn(
                'h-full items-center py-2',
                agentStatus !== 'Success' && 'hidden',
              )}
              onClick={() => {
                handleDeletionsAndNavigate();
                setIsViewAgentClicked(true);
              }}
            >
              View Agent
            </Button>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel className="min-w-[500px] h-screen border-l border-stroke-card">
          {/* INSTRUCT RIGHT SIDE */}
          <div
            className="h-[calc(100vh-130px)] scrollbar px-4 pt-4  col-span-1 border-b border-stroke-card text-text-paragraph flex-1"
            ref={chatRef}
          >
            <div className="flex items-start justify-between">
              <div className="w-full">
                <Flex className="items-center gap-2">
                  {agentStatus !== 'Success' && isEditMode && (
                    <AnimatedLoader
                      className="!me-0 aspect-square text-[#717171]"
                      height={25}
                      width={25}
                    />
                  )}
                  <Heading className="font-bold line-clamp-1" level={4}>
                    {agentDataMemo &&
                    agentDataMemo.length > 0 &&
                    agentStatus === 'Success'
                      ? ellipseText(agentDataMemo[0].agent_name, 40)
                      : 'Instructbot Name'}
                  </Heading>
                </Flex>

                <p className="text-xs w-[320px]">
                  {createAgentsLang.subHeading}
                </p>
              </div>
              {isEditMode && agentStatus === 'Success' && (
                <Button
                  id="preview-button-instructbot"
                  variant="outline"
                  className="text-black cursor-pointer "
                  onClick={() => {
                    handlePreview();
                    setBuboyResponse('');
                    setChat({ ...chat, instruchPanelActive: 'result' });
                  }}
                  disabled={!inputValue.length}
                >
                  Preview
                </Button>
              )}
            </div>
            <div className="mt-8">
              {inputValue.length === 0 ? (
                /* IF EMPTY PROMPT VARIABLES DISPLAY THIS */
                <EmptyInput />
              ) : (
                /* IF THERE'S INPUT PROMPT VALUES DISPLAY THIS */
                <div className="h-full mb-6 space-y-4 overflow-y-auto">
                  {inputValue.map((_, index) => (
                    <PromptInputLabel key={index} index={index} />
                  ))}
                </div>
              )}
            </div>

            {/* Sample Result */}
            <SubHeading level={4} className="font-medium">
              Sample Result
            </SubHeading>
            <div
              className="border border-stroke-card min-h-[200px] mt-1 w-auto bg-background-main sticky scrollbar px-6 rounded-lg flex flex-col justify-start items-start mb-4"
              // ref={chatRef}
            >
              {/* {messageThreadMemo.length >= 10 && hasNextPage && !isLoading ? (
                <div className="" ref={topRef}>
                  <AnimatedLoader />
                </div>
              ) : null} */}
              {botResponse || response ? (
                <p className="w-full text-sm text-textPrimary-400">
                  <div className="mt-4">
                    <AgentBotChat
                      id="testid"
                      message={botResponse}
                      key="id"
                      setMessages={setMessages}
                      avatar={
                        agentDataMemo.length > 0 &&
                        isEditMode &&
                        agentStatus === 'Success' &&
                        agentDataMemo[0].avatar !== null
                          ? agentDataMemo[0].avatar
                          : defaultAvatar || ''
                      }
                      avatarName={
                        isChatBotBuilderCreated
                          ? agentDataMemo.length > 0
                            ? ellipseText(agentDataMemo[0].agent_name, 25)
                            : ''
                          : 'Agent Buboy'
                      }
                      handleChat={() => {}}
                      isBotTyping={isBotTyping}
                      isInstruct
                    />
                  </div>
                </p>
              ) : (
                <p className="pt-4 text-sm font-normal text-gray-600">
                  Responses from the AI appear in this section.
                </p>
              )}
            </div>

            <div className={`fixed bottom-5 `}>
              <Button
                id="try-prompt-button-instructbot"
                variant="outline"
                onClick={() => {
                  if (
                    !isOptionsClicked &&
                    agentDataMemo?.[0]?.prompt_variables?.some(
                      (variable) => variable.mode === 'multipleChoice',
                    )
                  ) {
                    toast({
                      variant: 'destructive',
                      title: toastLang.error,
                      description: 'Please select an option before trying',
                    });
                  } else {
                    handleTestPromptSubmit();
                  }
                }}
                disabled={
                  !getValues('role') ||
                  !promptRef?.current?.innerText ||
                  isBotTyping ||
                  uploadReferenceLoading ||
                  (fileStatus !== 'Done' && isFileUploading) ||
                  isVideoUploading ||
                  (isChatBotBuilderCreated && agentStatus !== 'Success') ||
                  inputKey.some((item) => item === '')
                }
                className="py-2 bg-background-main border-stroke-card disabled:bg-home-card"
              >
                Try Prompt
              </Button>
            </div>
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
              id="cancel-alert-button-instructbot"
              variant="outline"
              disabled={isDeleteLoading}
              onClick={() => setOpenDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              id="continue-alert-button-instructbot"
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

      <AlertDialog open={openDeleteCategory}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this &quot;
              {currentCategory?.category_name}&quot;?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              id="cancel-delete-button-instructbot"
              variant="outline"
              onClick={() => setOpenDeleteCategory(false)}
            >
              Cancel
            </Button>
            <Button
              id="confirm-delete-button-instructbot"
              variant="default"
              onClick={() => {
                if (currentCategory) {
                  handleDeleteCategory(currentCategory?._id as string);
                }
              }}
              loading={deleteCategoryLoading}
              disabled={deleteCategoryLoading}
            >
              Confirm
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CreateInstructBot;
