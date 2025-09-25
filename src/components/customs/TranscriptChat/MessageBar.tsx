/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable radix */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { hasLink, isDLPLinkOnHold } from '@/lib/helpers/hasLink';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
// import { modalLang } from '@/lib/lang/modalLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  IShareChatRequestPayload,
  IShareChatResponsePayload,
  MessageType,
} from '@/lib/typings/IBebotChatHistory';
import { IContextClearRequestPayload } from '@/lib/typings/IBebotContextClear';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import { useWebsocketStore } from '@/zustand/stores/webSocketStore';
import { Share1Icon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
// import { shareStore } from '@/zustand/stores/shareStore';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useTheme } from '@/components/ui/theme-provider';
import { CONTENT_ITEMS } from '@/lib/lang/focusContentLang';
// import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import MicButton from '@/components/customs/Mic/MicButton';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { FiX } from 'react-icons/fi';
// import AddMyFilesModal from '@/components/customs/MyFiles/AddMyFilesModal';
// import BodyText from '../Typography/BodyText';
import UploadCardModal from '../Transcoder/UploadCardModal';
import UploadVideo from '../UploadVideo/UploadVideo';
import { Flex } from '../Wrappers';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import FileAttachmentsCard from './FileAttachmentsCard';
import ModelSelection from './ModelSelection';
import SearchContent from './SearchContent';
import UploadFile from './UploadFile';

interface Props {
  handleQuery: ({
    file_id,
    chat_room_id,
    isGenerateImage,
    mode,
    message,
    agent_name,
  }: HandleQueryType) => void;
  setMessages: React.Dispatch<React.SetStateAction<MessageType[]>>;
  id: string;
  refetch: () => void;
  // refetchChatroom: () => void;
  fileStatus?: string;
  fileProgress?: number;
  progressLoading: boolean;
  chatHistoryLength?: boolean;
  isBotTyping?: boolean;
  messages?: MessageType[];
  disableMessageBar?: boolean;
  setClientHeight?: (height: number) => void;
  hasFiles?: boolean;
  filesData?: any;
  isRequestPending?: boolean;
  // location?: string;
}

const MessageBar = ({
  // location,
  handleQuery,
  setMessages,
  id,
  refetch,
  fileStatus,
  fileProgress,
  progressLoading,
  chatHistoryLength,
  isBotTyping,
  messages,
  setClientHeight,
  disableMessageBar,
  hasFiles,
  filesData,
  isRequestPending,
}: Props) => {
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const hiddenVideoInput = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');
  const fileIdFromParams = searchParams.get('fileId');
  const selectedFocus = searchParams.get('source');

  const { toast } = useToast();
  const { uploadToApp } = useUploadStore();
  const { clearContext } = useContextClearService();
  const { selectAgent } = chatHistoryService();
  const { currentFileId, multipleFileId } = useFileStore();
  const { setStop } = useWebsocketStore();
  const { fileList, setFileList } = useFileStore();
  // const { addMyFilesModalOpen, setAddMyFilesModalOpen } = useMyFilesStore();
  const { showChatroom } = transcribeStore(['showChatroom']);
  const {
    currentRoomId,
    setSelectedAgent,
    selectedAgent,
    setCurrentChatId,
    isSuggestReply,
    setIsSuggestReply,
  } = useChatroomStore();
  const {
    isLoading,
    uploadFileModalOpen,
    setUploadFileModalOpen,
    uploadVideoModalOpen,
    setUploadVideoModalOpen,
    isVideoAttaching,
    isFileAttaching,
    setIsFileAttaching,
    defaultQuery,
  } = useChatStore([
    'isLoading',
    'uploadFileModalOpen',
    'uploadVideoModalOpen',
    'isVideoAttaching',
    'isFileAttaching',
    'defaultQuery',
    'setUploadFileModalOpen',
    'setUploadVideoModalOpen',
    'setIsVideoAttaching',
    'setIsFileAttaching',
  ]);

  const { user } = useAuthStore();
  const {
    showAgentSidebar,
    setShowAgentSidebar,
    setShowFilesSidebar,
    useImageGenerator,
    selectedSearchSource,
    setSelectedSearchSource,
    generateImage,
    setSelectedPlatform,
    setShare,
    share,
    setDisableAgentSidebar,
    setShowActivitySidebar,
    setModalConfig,
    closeModal,
  } = useMainStore([
    'showAgentSidebar',
    'setShowAgentSidebar',
    'setShowFilesSidebar',
    'setShowPdfViewer',
    'useImageGenerator',
    'selectedSearchSource',
    'setSelectedSearchSource',
    'generateImage',
    'setSelectedPlatform',
    'showFilesSidebar',
    'setShare',
    'share',
    'setDisableAgentSidebar',
    'setShowActivitySidebar',
    'setModalConfig',
    'closeModal',
  ]);

  const { setShowNotes } = transcribeStore(['setShowNotes']);

  // const {
  //   getVideoMetadata,
  //   result,
  //   isLoadingLinkMetaData,
  //   isSuccess,
  //   isValidationSuccess,
  //   reset,
  // } = useUrlValidator();
  const { updateChatRoom } = bebotChatroomService();
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);
  const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
    useMutation(clearContext);
  const { mutateAsync: selectAgentMutation } = useMutation(selectAgent);
  const { shareChat } = chatHistoryService();
  const { mutateAsync: shareChatMutation, isLoading: isShareLoading } =
    useMutation(shareChat);
  // const { resetChatWithVideo } = useChatWithVideo();
  const [userQuery, setUserQuery] = useState('');
  const [isClearingAgent, setIsClearingAgent] = useState(false);
  const [height, setHeight] = useState(64);
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldShowSummary, setShouldShowSummary] = useState(false);
  const [activeChatroomId, setActiveChatroomId] = useState<string | null>(null);

  const { theme } = useTheme();
  // const [gradientStyle, setGradientStyle] = useState({
  //   background:
  //     initialTheme === 'light'
  //       ? 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))'
  //       : 'linear-gradient(to bottom, transparent, rgba(43, 42, 39, 1))',
  //   backgroundSize: 'cover',
  // });

  const isQueryHasLink = hasLink(userQuery);
  const isLinkOnHold = isDLPLinkOnHold(userQuery);

  // const isPortrait = useMediaQuery('(orientation: portrait');

  const handleClearAgent = () => {
    setIsClearingAgent(true);
    selectAgentMutation(
      {
        chat_id: id,
        agent_name: [],
        chat_room_id: currentRoomId as string,
      },
      {
        onSuccess: () => {
          refetch();
          setSelectedAgent(undefined);
          setIsClearingAgent(false);
        },
      },
    );
  };

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      // Reset height to auto to get accurate scrollHeight
      textareaRef.current.style.height = 'auto';
      const maxHeight = 200; // Maximum height in pixels
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';

      setHeight(newHeight);

      if (setClientHeight) {
        if (newHeight > 64 && userQuery !== '') {
          // pass new height to clientheight to adjust the bottom padding of the chat container
          setClientHeight(newHeight - 64); // Call the function to update height
        } else {
          setClientHeight(0);
        }
      }
    }
  };

  const handleClearContext = (payload: IContextClearRequestPayload) => {
    clearContextMutation(payload, {
      onSuccess: () => {
        refetch();
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  // const handleAttachVideo = (url: string) => {
  //   resetChatWithVideo();
  //   setUserQuery('');
  //   setIsVideoAttaching(true);
  //   const videoLink: UploadedFileProps = {
  //     type: 'link',
  //     title: url,
  //     duration: '',
  //     id: Math.random() * 9999,
  //     link: url,
  //   };

  //   setUploadToApp({
  //     UploadedFiles: [videoLink],
  //   });
  // };

  const handleUpdateChatroom = async ({
    chat_room_id,
    isSuggestedReplyOn,
  }: {
    chat_room_id: string;
    isSuggestedReplyOn: boolean;
  }) => {
    updateChatroomMutation({
      chat_room_id,
      suggested_reply: isSuggestedReplyOn,
    });
  };

  const handleShareChat = (payload: IShareChatRequestPayload) => {
    shareChatMutation(payload, {
      onSuccess: (response: IShareChatResponsePayload) => {
        setShare({
          ...share,
          shareLink: response.data.share_id,
          shareModalOpen: true,
        });
      },
      onError: (error: any) => {
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: error.response?.data.message || errorLang.tryAgain,
        });
      },
    });
  };

  const getFilesData = useMemo(() => {
    if (
      !filesData ||
      !filesData.data?.length ||
      !filesData.data[0]?.files?.length
    )
      return [];

    return filesData.data[0].files.map((file: any) => ({
      file_name: file.file_name,
      _id: file._id,
      transcription_id: file.transcription_id,
      file_type: file.file_type,
      chat_rooms: file.chat_rooms,
      thumbnail_sources: file.thumbnail_sources,
      date_created: file.date_created,
    }));
  }, [filesData]);

  // useEffect(() => {
  //   const currentTheme = initialTheme || theme;

  //   // blurring effect at the bottom while bot is typing
  //   setGradientStyle({
  //     background:
  //       currentTheme === 'light'
  //         ? 'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))'
  //         : 'linear-gradient(to bottom, transparent, rgba(43, 42, 39, 1))',
  //     backgroundSize: 'cover',
  //   });
  // }, [theme, initialTheme]);

  useEffect(() => {
    setCurrentChatId(id);
  }, [id]);

  useEffect(() => {
    setUserQuery(defaultQuery.query);
  }, [defaultQuery]);

  useEffect(() => {
    const roomId = currentRoomId || chatroomIdFromParams;
    setActiveChatroomId(roomId);
  }, [currentRoomId, chatroomIdFromParams]);

  // useEffect(() => {
  //   if (isSuccess && isValidationSuccess && !result?.is_live) {
  //     setTimeout(() => {
  //       setSelectedPlatform('salina');
  //       handleAttachVideo(isQueryHasLink.url!);
  //       reset();
  //     }, 500);
  //   }
  // }, [isSuccess, isValidationSuccess]);

  useEffect(() => {
    if (
      fileProgress === 100 ||
      (fileProgress && fileProgress === 100 && fileStatus === 'Done')
    ) {
      setIsFileAttaching(false);
    }

    // disable agent sidebar for makewithai and translate when reloading the page
    if (showChatroom) {
      setDisableAgentSidebar(
        isBotTyping ||
          isRequestPending ||
          generateImage ||
          progressLoading ||
          !!(
            fileProgress &&
            fileProgress <= 100 &&
            fileStatus === 'Processing'
          ) ||
          uploadToApp.UploadedFiles.length !== 0,
      );
    } else {
      setDisableAgentSidebar(
        (!activeChatroomId ||
          !chatHistoryLength ||
          (!chatHistoryLength && multipleFileId.length > 1) ||
          isLoading ||
          isBotTyping ||
          isRequestPending ||
          generateImage ||
          progressLoading ||
          isFileAttaching ||
          !!(
            fileProgress &&
            fileProgress <= 100 &&
            fileStatus === 'Processing'
          ) ||
          uploadToApp.UploadedFiles.length !== 0 ||
          disableMessageBar) ??
          false,
      );
    }
  }, [
    fileProgress,
    fileStatus,
    isLoading,
    isBotTyping,
    isRequestPending,
    generateImage,
    progressLoading,
    disableMessageBar,
    chatHistoryLength,
    multipleFileId,
    isFileAttaching,
  ]);

  useEffect(() => {
    if (userQuery.trim() === '' || userQuery === '') {
      setHeight(64);
      if (setClientHeight) {
        setClientHeight(0);
      }
    }
  }, [userQuery]);

  useEffect(() => {
    const containerWidth = containerRef.current?.offsetWidth || 0;
    const totalFilesWidth = getFilesData.length * 250; // Assumes each card is this width

    if (totalFilesWidth > containerWidth) {
      setShouldShowSummary(true);
    } else {
      setShouldShowSummary(false);
    }
  }, [getFilesData]);

  // Set the selected search source based on the selected focus from params
  useEffect(() => {
    if (selectedFocus) {
      const matchSource = CONTENT_ITEMS.find(
        (item) => item.key === selectedFocus,
      );

      if (
        matchSource &&
        (!selectedSearchSource || selectedSearchSource.key !== selectedFocus)
      ) {
        setSelectedSearchSource(matchSource);
      }
    }
  }, [selectedFocus]);
  return (
    <div className="bg ml-0 flex items-center justify-center">
      <div
        className={cn(
          'fixed bottom-0 min-h-fit w-full rounded-none bg-card-main p-4 pt-1',
          // showChatroom &&
          //   '!w-full max-w-full !min-w-0 absolute md:mr-8 !bottom-0  mr-8 rounded-none bg-nav-main left-0',
          // isPortrait && 'max-[770px]:mr-0',
          // hasFiles && 'bg-transparent bottom-7',
        )}
      >
        {/* {isBotTyping &&
          botResponse !== '' &&
          !generateImage &&
          !useImageGenerator && (
            <div
              className={cn(
                'absolute z-40 w-full h-[100px] bottom-[136px] right-[2px]',
                showChatroom && 'absolute bottom-32',
                showPdfViewer && 'mr-[45px] mx-auto',
                hasFiles && 'bottom-[186px]',
              )}
              style={gradientStyle}
            />
          )} */}

        {hasFiles && (
          <div
            ref={containerRef}
            className="relative mx-2 flex h-11 items-center gap-2 rounded-t-md bg-message-bar-files px-2"
          >
            {shouldShowSummary ? (
              <div
                className="flex cursor-pointer rounded-md border border-stroke-card bg-background-main px-2 py-1 duration-300 hover:bg-background-main/60"
                onClick={() => {
                  setShowFilesSidebar(true);
                  setShowActivitySidebar(false);
                }}
              >
                <p className="flex items-center gap-2 text-xs font-medium text-text-paragraph">
                  <span>
                    <Icon.File
                      className="text-[#3090FB]"
                      width={20}
                      height={20}
                    />
                  </span>
                  {getFilesData.length} Attachments
                </p>
              </div>
            ) : (
              getFilesData.map((file: any) => (
                <div key={file._id}>
                  <FileAttachmentsCard
                    fileName={file.file_name}
                    fileType={file.file_type}
                    fileId={file._id}
                    transcriptionId={file.transcription_id}
                  />
                </div>
              ))
            )}
          </div>
        )}

        <div
          className={cn(
            'flex min-h-fit w-full flex-col',
            hasFiles && 'bg-card-main px-4 pb-3 pt-1',
          )}
        >
          <div className="relative my-3 flex w-full items-center justify-center gap-1">
            <TooltipWrapper content="Clear Context" side="bottom">
              <Button
                id="context-clear-button-chatroom"
                className="absolute left-3 top-1/2 -translate-y-1/2 transform rounded-md border-0 bg-transparent p-0 hover:bg-transparent md:left-2 md:p-2"
                variant="ghost"
                loading={isClearingContext}
                onClick={() => {
                  handleClearContext({
                    file_id: currentFileId || undefined,
                    chat_room_id:
                      (currentRoomId as string) || activeChatroomId!,
                    message: '',
                    user_id: user._id,
                  });
                }}
                disabled={
                  !activeChatroomId ||
                  isBotTyping ||
                  isLoading ||
                  (messages && messages.length < 2) ||
                  !!(
                    fileProgress &&
                    fileProgress <= 100 &&
                    fileStatus === 'Processing'
                  )
                }
              >
                <Icon.BroomIcon
                  height={24}
                  width={20}
                  className={cn(
                    'text-icon-main',
                    !isLoading && 'text-placeholder-main',
                    isClearingContext && 'hidden',
                  )}
                />
              </Button>
            </TooltipWrapper>

            <motion.textarea
              id="query-area-chatroom"
              animate={{ height }}
              maxLength={54000}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              ref={textareaRef}
              value={userQuery}
              tabIndex={0}
              rows={1}
              placeholder={homeLang.placeholders.searchBar}
              className={cn(
                'scrollbar text-md m-0 max-h-[300px] w-full resize-none rounded-md bg-input-custom-textarea p-5 !pl-12 !pr-[6.5rem] text-start text-text-paragraph placeholder-placeholder-main placeholder-opacity-30 focus:ring-0 focus-visible:ring-0 md:text-sm',
                theme === 'light' && 'border border-solid border-stroke-main',
              )}
              style={{
                overflowY: 'auto',
                fontFamily: 'Inter',
                outlineWidth: '0px',
                height,
              }}
              spellCheck="false"
              autoComplete="off"
              autoCorrect="off"
              autoSave="off"
              autoCapitalize="off"
              onChange={(e) => {
                setUserQuery(e.target.value);
                autoResizeTextarea();

                // if (isValidationSuccess) {
                //   reset();
                // }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (e.shiftKey) {
                    // If Shift + Enter, insert a newline
                    setUserQuery((prevMessage) => `${prevMessage}\n`);
                  } else {
                    if (
                      !activeChatroomId ||
                      isBotTyping ||
                      isRequestPending ||
                      progressLoading ||
                      (userQuery === '' && !isBotTyping) ||
                      uploadToApp.UploadedFiles.length !== 0 ||
                      disableMessageBar
                    )
                      return;

                    if (
                      userQuery.trim() !== '' &&
                      !progressLoading &&
                      !isBotTyping &&
                      !isVideoAttaching
                    ) {
                      if (isLinkOnHold) {
                        return;
                      }
                      if (isQueryHasLink.url) {
                        // getVideoMetadata(isQueryHasLink.url || '');
                      } else {
                        setSelectedPlatform('bebot');
                        if (
                          messages &&
                          messages.length === 1 &&
                          messages[0].id === '0'
                        ) {
                          setMessages([
                            {
                              id: '0',
                              message: userQuery,
                              type: 'user',
                              feedback: null,
                              file:
                                fileList.length > 0
                                  ? [
                                      {
                                        file_name: fileList[0].name,
                                        file_size: fileList[0].size,
                                        file_type: fileList[0].type,
                                      },
                                    ]
                                  : undefined,
                            },
                          ]);
                        } else {
                          setMessages((prev) => [
                            ...prev,
                            {
                              id: prev.length.toString(),
                              message: userQuery,
                              type: 'user',
                              feedback: null,
                              file:
                                fileList.length > 0
                                  ? [
                                      {
                                        file_name: fileList[0].name,
                                        file_size: fileList[0].size,
                                        file_type: fileList[0].type,
                                      },
                                    ]
                                  : undefined,
                            },
                          ]);
                        }

                        if (setClientHeight) {
                          setClientHeight(0);
                        }
                        setHeight(64);
                        setUserQuery('');

                        handleQuery({
                          file_id:
                            multipleFileId && multipleFileId !== '[]'
                              ? multipleFileId
                              : currentFileId || fileIdFromParams!,
                          chat_room_id:
                            (currentRoomId as string) || activeChatroomId!,
                          isGenerateImage:
                            (useImageGenerator as boolean) ||
                            (generateImage as boolean),
                          message: userQuery,
                          agent_name: selectedAgent,
                          is_suggest_reply: isSuggestReply,
                        });
                      }
                    }
                  }
                }
              }}
              // disabled={
              //   isLoadingLinkMetaData ||
              //   (isSuccess && isValidationSuccess && !result?.is_live)
              // }
            />

            <MicButton
              id="mic-button-chatroom"
              loaderClassName="absolute transform top-1/2 -translate-y-1/2 bg-[#F4F4F5] pointer-events-none right-14 md:right-16 border-0 p-1 md:p-2 rounded-full transition duration-300"
              stopClassName="absolute bg-red-500 hover:bg-red-700 right-[3.25rem] md:right-14 border-0 bottom-3 p-1 md:p-2 rounded-full transition duration-200"
              playClassName="absolute transform top-1/2 -translate-y-1/2 bg-icon-main/10 p-1 rounded-full md:p-2 right-14 md:right-16 border-0 transition-all duration-300 hover:bg-icon-main"
              height={24}
              width={24}
              handleMessageComplete={() => {
                // Message handling for mic input
              }}
              isDisabled={
                !activeChatroomId ||
                isBotTyping ||
                isRequestPending ||
                progressLoading ||
                !!(
                  fileProgress &&
                  fileProgress <= 100 &&
                  fileStatus === 'Processing'
                ) ||
                uploadToApp.UploadedFiles.length !== 0 ||
                disableMessageBar
                // isLoadingLinkMetaData ||
                // (isSuccess && isValidationSuccess && !result?.is_live)
              }
            />
            <button
              id="send-button-chatroom"
              className={cn(
                'absolute right-5 top-1/2 -translate-y-1/2 transform rounded-full border-0 bg-icon-main p-1 transition-all duration-300 disabled:opacity-10 md:right-[14px] md:p-2',
              )}
              type="button"
              disabled={
                !activeChatroomId ||
                isBotTyping ||
                isRequestPending ||
                progressLoading ||
                (userQuery === '' && !isBotTyping) ||
                !!(
                  fileProgress &&
                  fileProgress <= 100 &&
                  fileStatus === 'Processing'
                ) ||
                uploadToApp.UploadedFiles.length !== 0 ||
                disableMessageBar
                // isLoadingLinkMetaData ||
                // (isSuccess && isValidationSuccess && !result?.is_live)
              }
              onClick={() => {
                if (
                  userQuery.trim() !== '' &&
                  !progressLoading &&
                  !isBotTyping
                ) {
                  if (isLinkOnHold) {
                    return;
                  }
                  if (isQueryHasLink.url) {
                    // getVideoMetadata(isQueryHasLink.url || '');
                  } else {
                    setSelectedPlatform('bebot');
                    setMessages((prev) => [
                      ...prev,
                      {
                        id: prev.length.toString(),
                        message: userQuery,
                        type: 'user',
                        feedback: null,
                        file:
                          fileList.length > 0
                            ? [
                                {
                                  file_name: fileList[0].name,
                                  file_size: fileList[0].size,
                                  file_type: fileList[0].type,
                                },
                              ]
                            : undefined,
                      },
                    ]);
                    setUserQuery('');

                    handleQuery({
                      file_id: (multipleFileId as string) || fileIdFromParams!,
                      chat_room_id:
                        (currentRoomId as string) || activeChatroomId!,
                      isGenerateImage:
                        (useImageGenerator as boolean) ||
                        (generateImage as boolean),
                      message: userQuery,
                      is_suggest_reply: isSuggestReply,
                    });
                  }
                } else if (isBotTyping) {
                  setStop(true);
                }
              }}
            >
              <Icon.Navigation className="text-card-main" />
            </button>

            {/* {isLoadingLinkMetaData && (
              <AnimatedLoader className="absolute right-14 text-text-paragraph" />
            )}
            {isSuccess && isValidationSuccess && !result?.is_live && (
              <CheckCircle2Icon className="absolute right-14 fill-[#32D291] stroke-white" />
            )} */}
          </div>

          {/* {(isLinkOnHold ||
            (!isSuccess &&
              isValidationSuccess &&
              isQueryHasLink.url !== '' &&
              userQuery !== '' &&
              !isLoadingLinkMetaData &&
              !result?.is_live) ||
            (isSuccess &&
              result?.is_live &&
              userQuery !== '' &&
              isQueryHasLink.url !== '' &&
              isValidationSuccess)) && (
            <BodyText level={5} className="my-2 font-bold text-red-500">
              {modalLang.uploadVideo.err.link.url}
            </BodyText>
          )} */}
          {/* {(isLinkOnHold ||
            (isQueryHasLink.url !== '' && userQuery !== '')) && (
            <BodyText level={5} className="my-2 font-bold text-red-500">
              {modalLang.uploadVideo.err.link.url}
            </BodyText>
          )} */}
          <div>
            {fileList.length > 0 && !isBotTyping && (
              <Button
                title={fileList[0].name}
                variant="outline"
                className="my-1 flex h-6 items-center gap-1 bg-background-main px-2 py-1 text-xs font-medium"
                icon={
                  <Icon.CloseCircleOutlined
                    className="hover:fill-primary-500"
                    onClick={() => {
                      setFileList([]);
                      if (hiddenFileInput && hiddenFileInput.current) {
                        hiddenFileInput.current.value = '';
                      }

                      if (hiddenVideoInput && hiddenVideoInput.current) {
                        hiddenVideoInput.current.value = '';
                      }
                    }}
                  />
                }
                disabled={
                  !activeChatroomId ||
                  isLoading ||
                  isBotTyping ||
                  progressLoading ||
                  !!(
                    fileProgress &&
                    fileProgress <= 100 &&
                    fileStatus === 'Processing'
                  )
                }
              >
                {ellipseText(fileList[0].name, 25)}
              </Button>
            )}
            <div className="flex h-[2rem] w-full flex-wrap items-center justify-between gap-2 md:flex-nowrap">
              <div className="flex h-full items-center justify-start gap-2">
                <ModelSelection />

                <Popover>
                  <TooltipWrapper side="bottom" content="Select Focus">
                    <PopoverTrigger asChild>
                      <Button
                        data-testid="source-button-chatroom"
                        id="source-button-chatroom"
                        title={
                          selectedSearchSource
                            ? selectedSearchSource.title
                            : 'Salina Assistant'
                        }
                        variant="outline"
                        className="focus:stroke-main flex h-full items-center gap-1 rounded-md border-stroke-main bg-input-and-foreground-main px-2.5 text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-text-paragraph"
                        icon={selectedSearchSource && selectedSearchSource.icon}
                        disabled={
                          !activeChatroomId ||
                          isLoading ||
                          isBotTyping ||
                          progressLoading ||
                          !!useImageGenerator ||
                          !!generateImage ||
                          !!(
                            fileProgress &&
                            fileProgress <= 100 &&
                            fileStatus === 'Processing'
                          ) ||
                          uploadToApp.UploadedFiles.length !== 0 ||
                          disableMessageBar
                        }
                        childClass="gap-0"
                      >
                        {selectedSearchSource ? (
                          selectedSearchSource.title
                        ) : (
                          <div
                            className={cn(
                              'flex items-center justify-start gap-2',
                              selectedSearchSource && 'hidden',
                            )}
                          >
                            <Icon.SalinaBot className="size-4" />
                            <span className="hidden">Salina Assistant</span>
                          </div>
                        )}
                      </Button>
                    </PopoverTrigger>
                  </TooltipWrapper>
                  <PopoverContent
                    className={cn('w-auto p-4', showChatroom && 'mr-5')}
                    align="start"
                  >
                    <SearchContent />
                  </PopoverContent>
                </Popover>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <TooltipWrapper side="top" content="Select Attachments">
                      <DropdownMenuTrigger className="ml-auto" asChild>
                        <Button
                          id="attachments-button-chatroom"
                          variant="outline"
                          icon={<FiX className="rotate-45" size={16} />}
                          className="focus:stroke-main flex h-full items-center gap-1 rounded-md border-stroke-main bg-input-and-foreground-main px-2 py-1 text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-icon-main"
                          disabled={
                            isLoading ||
                            isBotTyping ||
                            generateImage ||
                            progressLoading ||
                            !!(
                              fileProgress &&
                              fileProgress <= 100 &&
                              fileStatus === 'Processing'
                            ) ||
                            uploadToApp.UploadedFiles.length !== 0 ||
                            disableMessageBar
                          }
                        />
                      </DropdownMenuTrigger>
                    </TooltipWrapper>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                      {/* <DropdownMenuItem
                        data-testid="my-files-button-chatroom"
                        id="my-files-button-chatroom"
                        onClick={() => {
                          setAddMyFilesModalOpen(true);

                          handleVideoControls({ playVideo: false });
                        }}
                        disabled={fileList.length >= 3 || !!generateImage}
                        className="gap-2 cursor-pointer"
                      >
                        <Icon.Folder2 className="size-5" />
                        {homeLang.searchBar.myFilesLabel}
                      </DropdownMenuItem> */}
                      <DropdownMenuItem
                        id="add-file-button-chatroom"
                        onClick={() => setUploadFileModalOpen(true)}
                        disabled={fileList.length >= 3 || !!generateImage}
                        className="gap-2"
                      >
                        <Icon.File
                          width={20}
                          height={20}
                          className="text-text-paragraph"
                        />
                        {homeLang.searchBar.fileLabel}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="upload-video-button-chatroom"
                        onClick={() => {
                          setModalConfig({
                            modalChildren: (
                              <UploadCardModal
                                callBackFunc={() => {
                                  closeModal();
                                }}
                              />
                            ),

                            modalOpen: true,
                            // onClose: () => reset(),
                            modalClass: 'w-full max-w-[570px]',
                          });
                        }}
                        className="gap-2"
                      >
                        <Icon.Playlist width={20} height={20} color="#050505" />
                        {homeLang.searchBar.videoLabel}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

                <HoverCard openDelay={1} closeDelay={1}>
                  <HoverCardTrigger asChild>
                    <Button
                      id="add-agents-button-chatroom"
                      variant="outline"
                      icon={<Icon.Astronaut className="h-full" />}
                      className={cn(
                        'focus:stroke-main flex h-full items-center gap-1 rounded-md border-stroke-main bg-input-and-foreground-main px-2 py-1 text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-icon-main',
                        showChatroom && 'hidden',
                      )}
                      disabled={
                        !activeChatroomId ||
                        !chatHistoryLength ||
                        (!chatHistoryLength && multipleFileId.length > 1) ||
                        isLoading ||
                        isBotTyping ||
                        generateImage ||
                        progressLoading ||
                        !!(
                          fileProgress &&
                          fileProgress <= 100 &&
                          fileStatus === 'Processing'
                        ) ||
                        uploadToApp.UploadedFiles.length !== 0 ||
                        disableMessageBar
                      }
                      onClick={() => {
                        setShowAgentSidebar(!showAgentSidebar);
                        setShowFilesSidebar(false);
                        setCurrentChatId(id);
                        setShowActivitySidebar(false);
                        setShowNotes(false);
                      }}
                    />
                  </HoverCardTrigger>
                  <HoverCardContent className="w-fit px-2 py-1" align="center">
                    <p>Select Agent</p>
                  </HoverCardContent>
                </HoverCard>
              </div>

              <div className="flex h-full items-center justify-end gap-2 pl-2">
                {selectedAgent && (
                  <Button
                    id="clear-agents-button-chatroom"
                    variant="outline"
                    className="focus:stroke-main h-8 rounded-md border-stroke-main bg-input-and-foreground-main text-xs font-medium text-text-paragraph hover:bg-hover-icon hover:text-text-paragraph md:text-sm"
                    size="sm"
                    onClick={() => handleClearAgent()}
                    disabled={
                      isClearingAgent ||
                      !activeChatroomId ||
                      isLoading ||
                      isBotTyping ||
                      progressLoading ||
                      !!(
                        fileProgress &&
                        fileProgress <= 100 &&
                        fileStatus === 'Processing'
                      ) ||
                      uploadToApp.UploadedFiles.length !== 0
                    }
                  >
                    Clear Agent
                  </Button>
                )}

                <div className="flex h-full items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="flex h-full items-center">
                      <TooltipWrapper side="top" content="Select Menu">
                        <Button
                          id="open-menu-button-chatroom"
                          variant="outline"
                          icon={
                            <Icon.ThreeVerticalDots
                              className={cn('w-[1rem] rotate-90')}
                            />
                          }
                          size="sm"
                          className="focus:stroke-main h-full rounded-md border-stroke-main bg-input-and-foreground-main px-2.5 text-text-paragraph hover:bg-hover-icon hover:text-icon-main"
                          disabled={
                            isLoading ||
                            isBotTyping ||
                            progressLoading ||
                            !!(
                              fileProgress &&
                              fileProgress <= 100 &&
                              fileStatus === 'Processing'
                            ) ||
                            uploadToApp.UploadedFiles.length !== 0 ||
                            disableMessageBar
                          }
                        />
                      </TooltipWrapper>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="start">
                      <DropdownMenuGroup>
                        {/* Generate image toggle button is disabled for now; not in use */}
                        {/* <DropdownMenuItem
                          id="generate-image-div-chatroom"
                          onClick={(e) => e.preventDefault()}
                          className="gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <Switch
                              id="generate-image-toggle-button-chatroom"
                              checked={generateImage || useImageGenerator}
                              onCheckedChange={(checked) => {
                                setGenerateImage(checked);
                                setUseImageGenerator(checked);

                                if (searchParams.has('mode') && !checked) {
                                  searchParams.delete('mode');
                                  setSearchParams(searchParams);
                                } else {
                                  setSearchParams(
                                    (prev) => {
                                      prev.set('mode', 'image');
                                      return prev;
                                    },
                                    { replace: true },
                                  );
                                }
                              }}
                              disabled={
                                isBotTyping ||
                                isLoading ||
                                !activeChatroomId ||
                                progressLoading ||
                                isFileAttaching
                              }
                            />
                            <span className="text-sm font-medium">
                              {homeLang.searchBar.generateToggle}
                            </span>
                          </div>
                        </DropdownMenuItem> */}

                        <DropdownMenuItem
                          id="suggested-replies-div-chatroom"
                          onClick={(e) => e.preventDefault()}
                          className="gap-2"
                        >
                          <Flex variant="centered" className="gap-2">
                            <Switch
                              id="suggested-replies-toggle-button-chatroom"
                              checked={
                                generateImage || useImageGenerator
                                  ? false
                                  : isSuggestReply
                              }
                              onCheckedChange={(checked) => {
                                setIsSuggestReply(checked);
                                handleUpdateChatroom({
                                  chat_room_id: chatroomIdFromParams!,
                                  isSuggestedReplyOn: checked,
                                });
                              }} // update chatroom also
                              disabled={
                                isLoading ||
                                isBotTyping ||
                                progressLoading ||
                                uploadToApp.UploadedFiles.length !== 0 ||
                                generateImage ||
                                useImageGenerator
                              }
                            />
                            <span className="truncate text-sm font-medium">
                              Suggested Replies
                            </span>
                          </Flex>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          disabled={
                            uploadToApp.UploadedFiles.length !== 0 ||
                            isBotTyping ||
                            isShareLoading
                          }
                          id="share-conversation-toggle-chatroom"
                          onClick={() => {
                            handleShareChat({
                              chat_room_id: chatroomIdFromParams!,
                            });
                          }}
                          className="cursor-pointer gap-2"
                        >
                          <div className="flex items-center gap-2">
                            {isShareLoading ? (
                              <AnimatedLoader
                                className="!me-0 flex-shrink-0 text-text-paragraph"
                                height={15}
                                width={15}
                              />
                            ) : (
                              <Share1Icon />
                            )}
                            <p className="truncate">Share Conversation</p>
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* My Files Modal */}
      {/* <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => {
          setAddMyFilesModalOpen(open);
        }}
      >
        <DialogContent className="max-w-6xl px-0 pb-0 max-h-[90vh] border-stroke-card">
          <AddMyFilesModal refetch={refetchChatroom} />
        </DialogContent>
      </Dialog> */}

      {/* File Attachment Modal */}
      <Dialog
        open={uploadFileModalOpen}
        onOpenChange={(open) => setUploadFileModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadFile />
        </DialogContent>
      </Dialog>

      {/* Video Attachment Modal */}
      <Dialog
        open={uploadVideoModalOpen}
        onOpenChange={(open) => setUploadVideoModalOpen(open)}
      >
        <DialogContent className="border-stroke-card">
          <UploadVideo canUploadVideos />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default memo(MessageBar);
