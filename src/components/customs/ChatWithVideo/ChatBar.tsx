/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-underscore-dangle */
import {
  Astronaut,
  BroomIcon,
  CloseCircleOutlined,
  File,
  Navigation,
  Playlist,
  SalinaBot,
  ThreeVerticalDots,
} from '@/assets/icons';
import { Button, Input } from '@/components/ui';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
// import { useSendMessage } from '@/hooks/useSendMessage';
import { useToast } from '@/components/ui/use-toast';
import { useContextClearService } from '@/dataServices/bebot/contextClear';
import useUpload from '@/hooks/useUpload';
// import { useWebsocketStream } from '@/hooks/useWebsocketStream';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IContextClearRequestPayload } from '@/lib/typings/IBebotContextClear';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
// import { useWebsocketStore } from '@/zustand/stores/webSocketStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSendMessage } from '@/hooks/useSendMessage';
import { cn } from '@/lib/utils';
import { useLearnLayout } from '@/zustand/stores/learnStore';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import { PlusIcon } from '@radix-ui/react-icons';
import _ from 'lodash';
import { FormEvent, forwardRef, useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import SearchContent from '../SearchBar/SeachContent';

interface FormStatus {
  loading: boolean;
  disabled: boolean;
}

interface Props {
  id: string;
  isReused?: boolean;
}

type PayloadType = {
  isChatWithVideo: boolean;
  chatroomId: string;
  // chat_room_id: string;
  mode: 'search';
  message: string;
  fileId: string;
  // file_id: string;
  isGenerateImage: boolean;
  transcribed_id: string;
};

const ChatBar = forwardRef(({ id, isReused }: Props, ref) => {
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // const { sendMessage } = useSendMessage();
  const scrollToBottom = useScrollToBottom();
  const { fileList, setFileList } = useFileStore();
  const { handleSelectFile } = useUpload();
  const {
    selectedSearchSource,
    useImageGenerator,
    showAgentSidebar,
    setShowAgentSidebar,
    generateImage,
    setGenerateImage,
    setUseImageGenerator,
  } = useMainStore([
    'selectedSearchSource',
    'useImageGenerator',
    'showAgentSidebar',
    'setShowAgentSidebar',
    'generateImage',
    'setGenerateImage',
    'setUseImageGenerator',
  ]);

  // const { handleWebsocketRequest } = useWebsocketStream();
  const { sendMessage } = useSendMessage();

  const { downloadInProgress } = useUploadStore();
  const { layout } = useLearnLayout();
  // const { setStop, chatSocket } = useWebsocketStore();

  const { selectedAgent, setSelectedAgent, setCurrentChatId } =
    useChatroomStore();
  const { chat: chatStoreData } = useChatStore(['chat']);
  const { user } = useAuthStore();
  const { botResponse, reset: resetBotResponseValue } =
    useChatBotResponseStore();
  const { addConvo, isProcessDone, setIsBotDone } = useAppEvents([
    'addConvo',
    'isProcessDone',
    'setIsBotDone',
  ]);
  const { processed } = useChatWithVideo();
  const [formStatus, setFormStatus] = useState<FormStatus>({
    loading: false,
    disabled: true,
  });
  const [inputType, setInputType] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const hiddenVideoInput = useRef<HTMLInputElement>(null);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId') || '';
  const roomId = searchParams.get('roomId') || '';
  const fileID = searchParams.get('fileId') || '';

  const { selectAgent } = chatHistoryService();
  const { clearContext } = useContextClearService();
  const { mutateAsync: selectAgentMutation } = useMutation(selectAgent);
  const { mutateAsync: clearContextMutation } = useMutation(clearContext);

  const handleSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    if (!formRef.current || !processed._id) return;

    const { chat } = formRef.current;

    if (
      botResponse.isTyping ||
      !chat.value.trim().length ||
      !botResponse.isDone
    )
      return;

    setFormStatus((prev: FormStatus) => ({ ...prev, loading: true }));
    resetBotResponseValue();

    const payload: PayloadType = {
      isChatWithVideo: true,
      // chat_room_id: roomId,
      chatroomId: roomId,
      mode: 'search',
      message: chat.value,
      fileId: fileID,
      isGenerateImage: generateImage!,
      transcribed_id: processId,
    };

    setIsBotDone(false);
    addConvo({ chat: [chat.value], type: 'user', suggestedReplies: [''] });
    formRef.current.reset();
    // await sendMessage(payload);
    sendMessage(payload);

    scrollToBottom(ref);
    setFormStatus((prev: FormStatus) => ({ ...prev, loading: false }));
    if (textareaRef && textareaRef.current) {
      textareaRef.current.style.paddingTop = '21px';
      textareaRef.current.style.paddingBottom = '0px';
      textareaRef.current.style.height = '60px';
    }
  };

  function submitOnEnter(e: any) {
    const { shiftKey, key } = e;

    if (key === 'Enter' && !shiftKey && formRef.current) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const formChange = () => {
    if (!formRef.current) return;

    const { chat } = formRef.current;
    const isValid = !chat.value.trim().length;
    setFormStatus((prev: FormStatus) => ({ ...prev, disabled: isValid }));
  };

  const debounce = _.debounce(formChange, 250);

  const handleFileClick = () => {
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.click();
    }
  };

  const handleVideoClick = () => {
    if (hiddenVideoInput && hiddenVideoInput.current) {
      hiddenVideoInput.current.click();
    }
  };

  const handleClearContext = (payload: IContextClearRequestPayload) => {
    clearContextMutation(payload, {
      onSuccess: () => {
        if (chatStoreData && chatStoreData.refetch) {
          chatStoreData.refetch();
        }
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

  const handleClearAgent = () => {
    selectAgentMutation(
      {
        chat_id: id,
        agent_name: [],
        chat_room_id: roomId as string,
      },
      {
        onSuccess: () => {
          // refetch();
          setSelectedAgent(undefined);
          if (chatStoreData && chatStoreData.refetch) {
            chatStoreData.refetch();
          }
        },
      },
    );
  };

  useEffect(() => {
    if (textareaRef && textareaRef.current) {
      if (inputType !== '' && textareaRef.current.clientHeight > 90) {
        textareaRef.current.style.paddingBottom = '50px';
        // textareaRef.current.style.height = '60px';
      } else {
        textareaRef.current.style.paddingTop = '21px';
        textareaRef.current.style.paddingBottom = '0px';
        textareaRef.current.style.height = '60px';
      }
    }
  }, [textareaRef.current, inputType]);

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  return (
    <div className="flex-col items-start justify-start relative">
      <form
        ref={formRef}
        onChange={debounce}
        onSubmit={handleSubmit}
        className="w-full"
      >
        <div className="w-full relative flex items-center justify-center my-3 gap-1">
          <button
            id="context-clear-button-chatroomvideo"
            className="absolute bottom-3 p-0 rounded-md md:bottom-[0.40rem] md:p-2 bg-transparent left-3 md:left-2 border-0"
            type="button"
            onClick={() => {
              handleClearContext({
                file_id: fileID,
                chat_room_id: roomId,
                message: '',
                user_id: user._id,
              });
            }}
            disabled={
              !processed._id ||
              botResponse.isTyping ||
              !botResponse.isDone ||
              downloadInProgress
            }
          >
            <BroomIcon
              height={24}
              width={20}
              color={botResponse.isTyping ? '#CDCDCD' : '#717171'}
            />
          </button>
          <textarea
            id="query-area-chatbar"
            className="bg-white border border-solid border-gray-500 max-h-[300px] p-4 pr-14 scrollbar pl-12 rounded-md text-start w-full m-0 resize-none text-[#717171] placeholder-[#717171] placeholder-opacity-30 focus:ring-0 focus-visible:ring-0 text-[16px] md:text-sm"
            name="chat"
            spellCheck="false"
            autoComplete="off"
            autoCorrect="off"
            autoSave="off"
            autoCapitalize="off"
            onKeyDown={submitOnEnter}
            placeholder={chatWithVideo.chatBar.placeholder}
            onChange={(e) => {
              setInputType(e.target.value);
              autoResizeTextarea();
            }}
            ref={textareaRef}
            style={{
              overflowY: 'auto',
              fontFamily: 'Inter',
              backgroundColor: 'white',
              outlineWidth: '0px',
            }}
          />

          {/* {botResponse.isTyping ? (
            <button
              disabled={
                chatWithVideoHistory.length <= 1 || !botResponse.canStopGenerate
              }
              onClick={() => {
                chatSocket?.send('stop');
                setBotResponse({
                  isTyping: false,
                  isFetching: false,
                  hasSuggestedReply: false,
                });
                setStop(true);
              }}
              type="button"
              className={cn(
                'absolute bottom-3 p-0 rounded-md md:bottom-[0.56rem] md:p-2 right-3 md:right-2 bg-primary-500 border-0 transition-colors duration-300',
                (chatWithVideoHistory.length <= 1 ||
                  downloadInProgress ||
                  !botResponse.canStopGenerate) &&
                  'bg-primary-500/50',
              )}
            >
              <StopCircle color="white" />
            </button>
          ) : (
            <button
              disabled={
                !processed._id ||
                inputType === '' ||
                botResponse.isTyping ||
                !botResponse.isDone ||
                downloadInProgress
              }
              type="submit"
              className={cn(
                'absolute bottom-3 p-0 rounded-md md:bottom-[0.56rem] md:p-2 right-3 md:right-2 bg-primary-500 border-0 transition-colors duration-300',
                (!processed._id ||
                  inputType === '' ||
                  botResponse.isTyping ||
                  !botResponse.isDone ||
                  downloadInProgress) &&
                  'bg-primary-500/50',
              )}
            >
              <Icon
                className="max-md:h-[24px] max-md:w-[24px]"
                icon="fluent:send-24-filled"
                color="#ffffff"
                width="21"
                height="21"
              />
            </button>
          )} */}

          <button
            id="submit-button-chatroomvideo"
            disabled={
              !processed._id ||
              inputType === '' ||
              botResponse.isTyping ||
              !botResponse.isDone ||
              downloadInProgress
            }
            type="submit"
            className={cn(
              'absolute bottom-3 p-0 rounded-full md:bottom-[0.56rem] md:p-2 right-3 md:right-2 bg-gray-900 border-0 transition-colors duration-300',
              (!processed._id ||
                inputType === '' ||
                botResponse.isTyping ||
                !botResponse.isDone ||
                downloadInProgress) &&
                'bg-[#717171]/20',
            )}
          >
            <Navigation />
          </button>
        </div>
      </form>
      <div className="flex flex-col items-start justify-between w-full">
        {fileList.length > 0 && !formStatus.loading && (
          <Button
            title={fileList[0].name}
            variant="outline"
            className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white my-1"
            // onClick={() => handleClick()}
            icon={
              <CloseCircleOutlined
                className="hover:fill-primary-500"
                onClick={() => setFileList([])}
              />
            }
            disabled={!isProcessDone}
          >
            {ellipseText(fileList[0].name, 25)}
          </Button>
        )}
        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center justify-start gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  title={
                    selectedSearchSource
                      ? selectedSearchSource.title
                      : 'Salina Assistant'
                  }
                  variant="outline"
                  className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
                  // onClick={() => setSearchPopoverOpen(!searchPopoverOpen)}
                  icon={selectedSearchSource && selectedSearchSource.icon}
                  disabled={
                    !processed._id ||
                    botResponse.isTyping ||
                    !botResponse.isDone
                  }
                >
                  {selectedSearchSource ? (
                    selectedSearchSource.title
                  ) : (
                    <div className="flex items-center justify-start gap-2">
                      <SalinaBot className="w-3" /> Salina Assistant
                    </div>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-4 w-auto" align="start">
                <SearchContent />
              </PopoverContent>
            </Popover>

            {layout.activeLayout === 'oneThird' && isReused && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    title={
                      selectedSearchSource
                        ? selectedSearchSource.title
                        : 'Salina Assistant'
                    }
                    variant="outline"
                    className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
                    // onClick={() => setSearchPopoverOpen(!searchPopoverOpen)}
                    icon={selectedSearchSource && selectedSearchSource.icon}
                    disabled={
                      !processed._id ||
                      botResponse.isTyping ||
                      !botResponse.isDone
                    }
                  >
                    {selectedSearchSource ? (
                      selectedSearchSource.title
                    ) : (
                      <div className="flex items-center justify-start gap-2">
                        <ThreeVerticalDots className="rotate-90" />
                        Options
                      </div>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="bg-background-100 grid p-1 w-[10rem]"
                  align="start"
                >
                  <Button
                    id="attach-file-button-chatbar"
                    variant="ghost"
                    className="text-[.8rem] font-medium h-6 px-1 py-4 w-full flex items-center gap-1 "
                    disabled
                    onClick={handleFileClick}
                    title="Attach a file"
                  >
                    Upload File
                    <Input
                      id="file-input-chatbar"
                      disabled={botResponse.isTyping}
                      type="file"
                      multiple={false}
                      onChange={handleSelectFile}
                      ref={hiddenFileInput}
                      className="hidden"
                      accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, text/csv"
                      // disabled={!!generateImage}
                    />
                  </Button>

                  <Button
                    key="video"
                    variant="ghost"
                    className="text-[.8rem] font-medium h-6 px-1 py-4 flex items-center gap-1 "
                    onClick={handleVideoClick}
                    // disabled={formStatus.loading || !isProcessDone}
                    disabled
                    title="Attach a video"
                  >
                    Upload Video
                    <Input
                      id="video-input-chatbar"
                      type="file"
                      multiple={false}
                      onChange={handleSelectFile}
                      ref={hiddenVideoInput}
                      className="hidden"
                      accept="video/aac, video/avi, video/flac, video/flv, video/m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv"
                      // disabled={!!generateImage}
                    />
                  </Button>

                  <Button
                    key="agent"
                    variant="ghost"
                    className="text-[.8rem] font-medium h-6 px-1 py-4 flex items-center gap-1 "
                    onClick={() => {
                      setShowAgentSidebar(!showAgentSidebar);
                      setCurrentChatId(id);
                    }}
                    disabled={
                      botResponse.isTyping ||
                      (selectedSearchSource &&
                        selectedSearchSource.key !== 'salina') ||
                      !!selectedAgent ||
                      !botResponse.isDone ||
                      downloadInProgress
                    }
                    // disabled
                    title="Add Agents"
                  >
                    View Agents
                  </Button>

                  <div className="gap-2 flex items-center mt-2">
                    <Switch
                      className="h-4 w-8"
                      thumb="w-[.8rem] h-[.8rem]"
                      checked={generateImage || useImageGenerator}
                      onCheckedChange={(checked) => {
                        setGenerateImage(checked);
                        setUseImageGenerator(checked);
                      }}
                      disabled={
                        formStatus.loading ||
                        botResponse.isTyping ||
                        !botResponse.isDone
                      }
                      // disabled
                    />
                    <p className="text-[.8rem] font-medium mb-[.1rem]">
                      {homeLang.searchBar.generateToggle}
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            )}

            {(!isReused || layout.activeLayout !== 'oneThird') && (
              <>
                {/* <Button
                  variant="outline"
                  className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
                  disabled
                  onClick={handleFileClick}
                  title="Attach a file"
                >
                  <LiaFileAlt />

                  <Input
                    disabled={botResponse.isTyping}
                    type="file"
                    multiple={false}
                    onChange={handleSelectFile}
                    ref={hiddenFileInput}
                    className="hidden"
                    accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, text/csv"
                    // disabled={!!generateImage}
                  />
                </Button>

                <Button
                  key="video"
                  variant="outline"
                  className="text-xs font-medium h-6 px-1 py-1 flex items-center gap-1 bg-white"
                  onClick={handleVideoClick}
                  // disabled={formStatus.loading || !isProcessDone}
                  disabled
                  title="Attach a video"
                >
                  <Film height={14} className="m-0 p-0" />
                  <Input
                    type="file"
                    multiple={false}
                    onChange={handleSelectFile}
                    ref={hiddenVideoInput}
                    className="hidden"
                    accept="video/aac, video/avi, video/flac, video/flv, video/m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv"
                    // disabled={!!generateImage}
                  />
                </Button>

                <Button
                  key="agent"
                  variant="outline"
                  className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
                  onClick={() => {
                    setShowAgentSidebar(!showAgentSidebar);
                    setCurrentChatId(id);
                  }}
                  disabled={
                    botResponse.isTyping ||
                    (selectedSearchSource &&
                      selectedSearchSource.key !== 'salina') ||
                    !!selectedAgent ||
                    !botResponse.isDone ||
                    downloadInProgress
                  }
                  // disabled
                  title="Add Agents"
                >
                  <AiOutlineUser className="m-0 p-0 h-[14px] w-[14px]" />
                </Button> */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      id="add"
                      variant="outline"
                      icon={<PlusIcon />}
                      className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
                      disabled={
                        formStatus.loading ||
                        botResponse.isTyping ||
                        !botResponse.isDone
                      }
                    >
                      Add
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="add-file"
                        // onClick={() => setUploadFileModalOpen(true)}
                        disabled
                        className="gap-2"
                      >
                        <File
                          width={20}
                          height={20}
                          className="text-text-paragraph"
                        />
                        {homeLang.searchBar.fileLabel}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="add-video"
                        // onClick={uploadVideo}
                        disabled
                        className="gap-2"
                      >
                        <Playlist width={20} height={20} color="#050505" />
                        {homeLang.searchBar.videoLabel}
                        {/* </Button> */}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="add-agents"
                        onClick={() => {
                          setShowAgentSidebar(!showAgentSidebar);
                          setCurrentChatId(id);
                        }}
                        className="gap-2"
                      >
                        <Astronaut />
                        Agents
                        {/* </Button> */}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>

          {(!isReused || layout.activeLayout !== 'oneThird') && (
            <div className=" flex items-center justify-end gap-2 pl-2">
              {selectedAgent && (
                <Button
                  variant="outline"
                  className="bg-white h-6 text-sm font-medium text-[#0F172A]"
                  size="sm"
                  onClick={() => handleClearAgent()}
                  disabled={
                    !!useImageGenerator ||
                    !botResponse.isDone ||
                    botResponse.isTyping
                  }
                >
                  Clear Agent
                </Button>
              )}

              <div className="gap-2 flex items-center">
                <Switch
                  checked={generateImage || useImageGenerator}
                  onCheckedChange={(checked) => {
                    setGenerateImage(checked);
                    setUseImageGenerator(checked);
                  }}
                  disabled={
                    formStatus.loading ||
                    botResponse.isTyping ||
                    !botResponse.isDone
                  }
                  // disabled
                />
                <span className="text-sm font-medium">
                  {homeLang.searchBar.generateToggle}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default ChatBar;
