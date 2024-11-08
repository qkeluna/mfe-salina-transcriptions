/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import { ChatBubbleIcon, Share } from '@/assets/icons';
import Download from '@/assets/icons/Download';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { useDownloadTranscriptService } from '@/dataServices/salina/downloadTranscript';
import { useShareTranscribe } from '@/dataServices/salina/share';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
// import { Switch } from '@/components/ui/switch';
import VideoToggle from '@/assets/icons/VideoToggle';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { cn } from '@/lib/utils';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useMutation } from 'react-query';
import {
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

// import MagicWand from '@/assets/icons/MagicWand';
import Back from '@/assets/icons/Back';
import MagicWand from '@/assets/icons/MagicWand';
import Note from '@/assets/icons/Note';
import SpeechToText from '@/assets/icons/SpeechToText';
import Video2NoBG from '@/assets/icons/Video2NoBG';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { useChapterData } from '@/hooks/useChapterData';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useEffect, useRef } from 'react';
import { useJoyride } from '@/providers/JoyrideProvider';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { Flex } from '../Wrappers';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import SalinaTranscribeButton from './SalinaTranscribeButton';
import TranscriptInProgressModal from './TranscriptInProgressModal';

const VideoTranscriptionHeader = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    showChatroom,
    showTranscriptWithCC,
    setShowTranscriptWithCC,
    showNotes,
    setShowNotes,
    videoDetails,
    isHighlightedText,
    setIsHighlightedText,
    processStatus,
    setShowShareModal,
    setGeneratedShareToken,
    setShowChatroom,
  } = transcribeStore([
    'showChatroom',
    'showTranscriptWithCC',
    'setShowTranscriptWithCC',
    'showNotes',
    'setShowNotes',
    'videoDetails',
    'isHighlightedText',
    'setIsHighlightedText',
    'processStatus',
    'setShowShareModal',
    'setGeneratedShareToken',
    'setShowChatroom',
  ]);
  const {
    resetMainStore,
    setActivePdfID,
    setShowPdfViewer,
    setModalConfig,
    showPdfViewer,
    setShowMakeWithAiContent,
  } = useMainStore([
    'resetMainStore',
    'setActivePdfID',
    'setShowPdfViewer',
    'setModalConfig',
    'showPdfViewer',
    'setShowMakeWithAiContent',
  ]);
  const { setShowVideo, showVideo, setShowPip, setIsVideoPlaying } =
    videoPlayerStore([
      'setShowVideo',
      'showVideo',
      'setShowPip',
      'setIsVideoPlaying',
    ]);
  const { user } = useAuthStore();
  const { state, search, pathname } = useLocation();
  const navigate = useNavigate();

  const { toast } = useToast();
  const processId = searchParams.get('processId');
  const makewithairoute = pathname.includes('makewithai');
  const fileId = searchParams.get('fileId');

  const transcriptionNavLinkRef = useRef<HTMLAnchorElement>(null);
  const { setStepIndex, activeNavLink, setActiveNavLink } =
    useOnboardingStore();
  const { isTourOpen } = useJoyride();

  const {
    selectedLanguageValue,
    showTranslatedData,
    selectedPlatform,
    translationTargetLanguage,
  } = useTranslatedStore([
    'selectedLanguageValue',
    'showTranslatedData',
    'selectedPlatform',
    'translationTargetLanguage',
  ]);

  const { setIsVideoAttaching } = useChatStore(['setIsVideoAttaching']);
  const { reset: resetChatroom } = useChatroomStore();
  const { resetValues: resetFiles } = useFileStore();
  const { reset } = useAppEvents(['reset']);
  const { resetChatWithVideo } = useChatWithVideo();
  const { transcodedData, status } = useVideoStore([
    'transcodedData',
    'status',
  ]);
  const { generateShare } = useShareTranscribe();
  const { downloadTranscript } = useDownloadTranscriptService();
  const { mutateAsync: downloadTranscriptMutation } =
    useMutation(downloadTranscript);
  const { mutateAsync: generateShareMutation, isLoading } =
    useMutation(generateShare);

  // const [showShareModal, setShowShareModal] = useState(false);

  const { isChaptersTabDisabled } = useChapterData(processId);

  const transcribedLanguageCode = allLanguage.filter((item) =>
    transcodedData && transcodedData.transcript
      ? item.value === transcodedData.transcript[0]?.language_code
      : item.value === 'en',
  );

  const handleDownloadTranscript = (
    fileType: 'srt' | 'vtt' | 'txt',
    isTranslation: boolean,
  ) => {
    if (processId) {
      downloadTranscriptMutation(
        {
          process_id: processId,
          type: fileType,
          origin_translation_iso_code:
            transcribedLanguageCode.length > 0 && isTranslation
              ? transcribedLanguageCode[0].value
              : 'en',
          target_translation_iso_code: isTranslation
            ? selectedLanguageValue
            : undefined,
          translated_by: selectedPlatform as 'yandex' | 'google' | 'gpt',
        },
        {
          onSuccess: (response: any) => {
            const blob = new Blob([response], {
              type: 'text/plain',
            });

            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = `${transcodedData?.file_name}(Transcribed - ${
              isTranslation
                ? translationTargetLanguage.label
                : transcribedLanguageCode && transcribedLanguageCode.length > 0
                  ? transcribedLanguageCode[0].label
                  : ''
            }).${fileType}`;
            link.click();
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
    }
  };

  const handleShowShareModal = () => {
    generateShareMutation(
      { process_id: processId as string },
      {
        onSuccess: (response: any) => {
          setShowShareModal(true);
          setGeneratedShareToken(response);
        },
      },
    );
  };

  // const handleUseSalinaVideo = () => {
  //   setSalinaTranscribe(true);
  //   setModalConfig({
  //     modalOpen: true,
  //     modalChildren: <TranscribeSalinaModal />,
  //     modalClass: 'w-[31rem] pt-4 px-6 pb-8',
  //   });
  // };

  const handleNavigatePage = () => {
    if (state?.prevPath) {
      navigate(state?.prevPath);
      return;
    }
    navigate('/home');
    resetMainStore();
    reset();
    resetChatWithVideo();
    resetChatroom();
    resetFiles();
    setIsVideoAttaching(false);
    setShowPdfViewer(false);
    setActivePdfID(undefined);
  };

  // const renderContent = () => {
  //   // if (state?.processId) return 'Back to Home';

  //   if (state?.prevPathName === '/files') return 'Back to Files';

  //   if (state?.prevPathName === '/chat') return 'Back to Chat';

  //   if (state?.prevPathName === '/chats/home') return 'Back to My Chats';

  //   return 'Back to Home';
  // };

  // useEffect(() => {
  //   if (showChatroom === false) {
  //     setSearchParams(
  //       (prevParams) => {
  //         prevParams.delete('rid');
  //         return prevParams;
  //       },
  //       { replace: true },
  //     );
  //   }
  // }, []);

  useEffect(() => {
    if (activeNavLink === 'transcription') {
      transcriptionNavLinkRef.current?.click();
      setActiveNavLink(null); // Reset after clicking
    }
  }, [activeNavLink, setActiveNavLink]);

  useEffect(() => {
    setIsHighlightedText(false);
  }, []);

  return (
    <div className="bg-background-main text-text-paragraph h-[48px] border-b-[1px] border-stroke-card flex justify-between items-center">
      <div className="p-2">
        <Button
          variant="ghost"
          icon={<Back className="size-[1.5rem]" />} // <ArrowDownHalfTriangle className="w-[1.3rem] rotate-90" />
          id="transcript-back-button"
          className="hover:bg-hover-card hover:text-icon-main"
          size="sm"
          onClick={handleNavigatePage}
        />
        {/* {renderContent()}
        </Button> */}
      </div>
      <div className="flex items-center h-full gap-4 bg-red-500/0">
        {transcriptionLang.videoLinks.map((link) => {
          return (
            <p
              id={`transcription-header-route-${link.label}`}
              key={`transcription-header-key-${link.label}`}
              className={cn(
                'h-full flex items-center relative text-[.9rem] text-sm whitespace-nowrap text-text-transcript-header',
                link.disabled && 'pointer-events-none opacity-50',
                link.hide && 'hidden',
              )}
            >
              <NavLink
                ref={transcriptionNavLinkRef}
                end
                key={`learn-nav-outlet-${link.label}`}
                id={`transcription-navlink-${link.path}`}
                className={({ isActive }) => {
                  const active = isActive
                    ? `transcription-navlink-${link.path} text-text-transcript-header-active after:content-[""] after:w-full after:h-[.1rem] after:bg-text-transcript-header-active after:absolute after:-bottom-[1px] after:left-[0] z-[50] after:rounded-full font-semibold`
                    : '';

                  return `${active} block`; // style for active route
                }}
                to={`${activeNavLink === 'transcription' ? 'transcription' : link.path}${search}`}
                state={{ ...state }}
                onClick={(e) => {
                  if (isTourOpen && fileId && !user?.salina_walkthrough) {
                    // Move to the next step when a spotlight click is triggered
                    setStepIndex((prevIndex) => prevIndex + 1);
                  }
                  if (
                    fileId === null &&
                    (link.path === 'makewithai' ||
                      link.path === 'sentence' ||
                      link.path === 'chapter')
                  ) {
                    setModalConfig({
                      modalChildren: (
                        <TranscriptInProgressModal
                          path={link.label}
                          isFor="transcript"
                        />
                      ),
                      modalOpen: true,
                      modalClass: 'w-full max-w-[495px]',
                    });
                    e.preventDefault();
                    return;
                  }

                  if (link.path === 'chapter' && isChaptersTabDisabled) {
                    setModalConfig({
                      modalChildren: (
                        <TranscriptInProgressModal
                          path="Chapters"
                          isFor="sentences"
                        />
                      ),
                      modalOpen: true,
                      modalClass: 'w-full max-w-[495px]',
                    });
                    e.preventDefault();
                    return;
                  }

                  if (
                    link.path === 'makewithai' &&
                    showTranscriptWithCC === true &&
                    showVideo === true
                  ) {
                    setShowTranscriptWithCC(false);
                  }
                }}
              >
                {link.path === 'makewithai' ? (
                  <span className="flex gap-1">
                    <MagicWand className="w-4 h-4" />
                    {link.label}
                  </span>
                ) : (
                  link.label
                )}
              </NavLink>
            </p>
          );
        })}
      </div>

      <div className="border-x border-stroke-card px-4 xl:px-20 h-full items-center justify-center w-[21rem] mx-2">
        {makewithairoute && (
          <Flex
            className={cn('gap-6 h-full items-center', makewithairoute && '')}
          >
            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <div
                  className="bg-home-card p-0.5 rounded-md cursor-pointer hover:bg-hover-dropdown duration-300"
                  onClick={() => {
                    setIsVideoPlaying(false);
                    // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
                    setShowVideo(!showVideo);
                    setShowChatroom(false);
                    setShowTranscriptWithCC(false);
                    setShowNotes(false);
                    setShowPip(false);
                  }}
                >
                  <Video2NoBG
                    className={`w-5 h-5 ${showVideo === true ? 'stroke-primary-500' : 'stroke-icon-main'}`}
                  />
                </div>
              </HoverCardTrigger>
              <HoverCardContent className="px-2 py-1 w-fit" align="center">
                <p>{!showVideo ? 'Show video' : 'Hide video'}</p>
              </HoverCardContent>
            </HoverCard>

            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <div
                  className="bg-home-card cursor-pointer p-0.5 rounded-md hover:bg-hover-dropdown duration-300"
                  onClick={() => {
                    setShowVideo(false);
                    setShowTranscriptWithCC(false);
                    setShowNotes(false);
                    setShowChatroom(!showChatroom);

                    if (showPdfViewer) {
                      setShowPdfViewer(false);
                      setShowMakeWithAiContent(true);
                    }
                  }}
                >
                  <ChatBubbleIcon
                    className={`w-5 h-5 ${showChatroom === true ? 'stroke-primary-500' : 'stroke-icon-main'}`}
                  />
                </div>
              </HoverCardTrigger>
              <HoverCardContent className="px-2 py-1 w-fit" align="center">
                <p>{!showChatroom ? 'Show chat' : 'Hide chat'}</p>
              </HoverCardContent>
            </HoverCard>

            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <div
                  className="bg-home-card p-0.5 rounded-md cursor-pointer hover:bg-hover-dropdown duration-300"
                  onClick={() => {
                    setShowVideo(false);
                    setShowTranscriptWithCC(false);
                    setShowChatroom(false);
                    setShowNotes(!showNotes);
                    setSearchParams(
                      (prevParams) => {
                        prevParams.delete('sort');
                        return prevParams;
                      },
                      { replace: true },
                    );
                  }}
                >
                  <Note
                    className={cn(
                      'w-5 h-5 text-icon-main',
                      showNotes && 'text-[#E05044]',
                    )}
                  />
                </div>
              </HoverCardTrigger>
              <HoverCardContent className="px-2 py-1 w-fit" align="center">
                <p>{!showNotes ? 'Show notes' : 'Hide notes'}</p>
              </HoverCardContent>
            </HoverCard>

            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <div
                  className="bg-home-card p-0.5 rounded-md cursor-pointer hover:bg-hover-dropdown duration-300"
                  onClick={() => {
                    setShowNotes(false);
                    setShowVideo(false);
                    setShowChatroom(false);
                    setShowTranscriptWithCC(!showTranscriptWithCC);
                  }}
                >
                  <SpeechToText
                    className={`w-5 h-5 ${showTranscriptWithCC === true ? 'stroke-primary-500' : 'stroke-icon-main'}`}
                  />
                </div>
              </HoverCardTrigger>
              <HoverCardContent className="px-2 py-1 w-fit" align="center">
                <p>
                  {!showTranscriptWithCC
                    ? 'Show transcript'
                    : 'Hide transcript'}
                </p>
              </HoverCardContent>
            </HoverCard>
          </Flex>
        )}
      </div>

      <div className="flex items-center justify-end h-full gap-2 bg-red-500/0">
        <div className="flex items-center justify-center gap-2 bg-red-500/0">
          <HoverCard openDelay={1} closeDelay={1}>
            <HoverCardTrigger className="flex">
              <Switch
                className="bg-red-500"
                id="transcription-highlight-switch"
                checked={isHighlightedText}
                onCheckedChange={(value) => setIsHighlightedText(value)}
                // disabled={!videoDetails?.transcribe_word_timestamps}
              />
            </HoverCardTrigger>
            {videoDetails?.is_youtube_cc && (
              <HoverCardContent className="w-fit">
                <p className="text-xs">Only available in Salina Transcribe</p>
              </HoverCardContent>
            )}
          </HoverCard>

          <p className="font-semibold text-[14px]">Highlight</p>
        </div>
        <SalinaTranscribeButton />

        <div className="flex items-center justify-center">
          <HoverCard openDelay={1} closeDelay={1}>
            <HoverCardTrigger asChild>
              <Button
                id="transcription-share"
                icon={
                  isLoading ? undefined : (
                    <Share className="flex-shrink-0 w-5 text-icon-main" />
                  )
                }
                variant="ghost"
                className="!text-[14px] hover:bg-hover-icon"
                childClass={cn(
                  'capitalize font-semibold h-full flex-row-reverse !text-[14px]',
                  isLoading && 'flex-row',
                )}
                onClick={() => handleShowShareModal()}
                loading={isLoading}
                disabled={
                  isLoading ||
                  !!processStatus?.statusInPercentage ||
                  status !== 'complete'
                }
                loaderColor="#27286d"
                loaderHeight={15}
                loaderWidth={20}
              >
                {/* {transcriptionLang.button.share} */}
              </Button>
            </HoverCardTrigger>
            <HoverCardContent className="px-2 py-1 w-fit" align="center">
              <p>Share</p>
            </HoverCardContent>
          </HoverCard>

          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={
                !!processStatus?.statusInPercentage || status !== 'complete'
              }
              className="disabled:opacity-50 disabled:pointer-events-none"
            >
              <TooltipWrapper content="Download">
                <Button
                  id="transcription-salina-download-transcript"
                  icon={<Download className="w-5 text-icon-main" />}
                  variant="ghost"
                  className="!text-[14px] hover:bg-hover-icon"
                  childClass={cn(
                    'capitalize font-semibold flex-row-reverse !text-[14px]',
                  )}
                >
                  {/* {transcriptionLang.button.download} */}
                </Button>
              </TooltipWrapper>
              {/* <HoverCard openDelay={1} closeDelay={1}>
                <HoverCardTrigger asChild></HoverCardTrigger>
                <HoverCardContent className="px-2 py-1 w-fit" align="center">
                  <p>Download</p>
                </HoverCardContent>
              </HoverCard> */}
            </DropdownMenuTrigger>
            <DropdownMenuContent className="px-2 ">
              <DropdownMenuItem
                id="transcription-salina-download-transcript-srt"
                key="srt"
                textValue="srt"
                className={`cursor-pointer `}
                onClick={() => {
                  handleDownloadTranscript('srt', false);
                }}
              >
                {`Transcribe_${
                  transcribedLanguageCode.length > 0
                    ? transcribedLanguageCode[0].value
                    : 'en'
                }_SRT`}
              </DropdownMenuItem>
              <DropdownMenuItem
                id="transcription-salina-download-transcript-vvt"
                key="vtt"
                textValue="vtt"
                className={`cursor-pointer `}
                onClick={() => {
                  handleDownloadTranscript('vtt', false);
                }}
              >
                {`Transcribe_${
                  transcribedLanguageCode.length > 0
                    ? transcribedLanguageCode[0].value
                    : 'en'
                }_VTT`}
              </DropdownMenuItem>
              <DropdownMenuItem
                id="transcription-salina-download-transcript-txt"
                key="txt"
                textValue="txt"
                className={`cursor-pointer `}
                onClick={() => {
                  handleDownloadTranscript('txt', false);
                }}
              >
                {`Transcribe_${
                  transcribedLanguageCode.length > 0
                    ? transcribedLanguageCode[0].value
                    : 'en'
                }_TXT`}
              </DropdownMenuItem>
              {translationTargetLanguage.label &&
                showTranslatedData.length > 0 && (
                  <>
                    <DropdownMenuItem
                      id="translation-salina-download-transcript-srt"
                      key="srt"
                      textValue="srt"
                      className={`cursor-pointer `}
                      onClick={() => {
                        handleDownloadTranscript('srt', true);
                      }}
                    >
                      {`Translate_${translationTargetLanguage.value}_SRT`}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      id="translation-salina-download-transcript-vtt"
                      key="vtt"
                      textValue="vtt"
                      className={`cursor-pointer `}
                      onClick={() => {
                        handleDownloadTranscript('vtt', true);
                      }}
                    >
                      {`Translate_${translationTargetLanguage.value}_VTT`}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      id="translation-salina-download-transcript-txt"
                      key="txt"
                      textValue="txt"
                      className={`cursor-pointer `}
                      onClick={() => {
                        handleDownloadTranscript('txt', true);
                      }}
                    >
                      {`Translate_${translationTargetLanguage.value}_TXT`}
                    </DropdownMenuItem>
                  </>
                )}
            </DropdownMenuContent>
          </DropdownMenu>
          {!makewithairoute && (
            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <Button
                  id="transcription-hide-unhide-video"
                  variant="ghost"
                  className="bg-red-500/0 hover:bg-hover-icon"
                  icon={
                    <VideoToggle
                      className={cn(
                        'w-[1.4rem] text-icon-main',
                        showVideo && 'rotate-180 scale-y-[-1] text-primary-500',
                      )}
                    />
                  }
                  onClick={() => {
                    setIsVideoPlaying(false);
                    // setVideoPlayer({ ...videoPlayer, videoIsPlaying: false });
                    setShowVideo(!showVideo);
                    setShowPip(false);
                    setShowChatroom(false);
                    setShowNotes(false);
                  }}
                />
              </HoverCardTrigger>
              <HoverCardContent className="px-2 py-1 w-fit" align="center">
                <p>Show/Hide video</p>
              </HoverCardContent>
            </HoverCard>
          )}
        </div>

        <ModeToggle />
      </div>
    </div>
  );
};

export default VideoTranscriptionHeader;
