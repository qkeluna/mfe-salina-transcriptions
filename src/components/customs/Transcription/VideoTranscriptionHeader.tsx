/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { useChapterData } from '@/hooks/useChapterData';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { cn } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useEffect, useRef } from 'react';
import {
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { Flex } from '../Wrappers';
import HighlightSelection from './HighlightSelection';
import TranscriptInProgressModal from './TranscriptInProgressModal';
import TrancriptionDownloadButton from './TranscriptionDownloadButton';

/**
 * Manages the header for the video transcription interface.
 * It handles the display and interaction elements related to video transcription features.
 */
const VideoTranscriptionHeader = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    showChatroom,
    showTranscriptWithCC,
    setShowTranscriptWithCC,
    showNotes,
    setShowNotes,
    setIsHighlightedText,
    setShowChatroom,
  } = transcribeStore([
    'showChatroom',
    'showTranscriptWithCC',
    'setShowTranscriptWithCC',
    'showNotes',
    'setShowNotes',
    'setIsHighlightedText',
    'setShowChatroom',
  ]);
  const { speakerModalOpen } = useTranslatedStore(['speakerModalOpen']);
  const {
    resetMainStore,
    setActivePdfID,
    setShowPdfViewer,
    setModalConfig,
    showPdfViewer,
    setShowMakeWithAiContent,
    isInactiveModalOpen,
    modalConfig,
  } = useMainStore([
    'resetMainStore',
    'setActivePdfID',
    'setShowPdfViewer',
    'setModalConfig',
    'showPdfViewer',
    'setShowMakeWithAiContent',
    'isInactiveModalOpen',
    'modalConfig',
  ]);
  const { setShowVideo, showVideo, setShowPip, setIsVideoPlaying } =
    videoPlayerStore([
      'setShowVideo',
      'showVideo',
      'setShowPip',
      'setIsVideoPlaying',
    ]);
  const { isApplyModalOpen } = useIdiomsStore(['isApplyModalOpen']);
  const { user } = useAuthStore();
  const { state, search, pathname } = useLocation();
  const navigate = useNavigate();

  const processId = searchParams.get('processId');
  const makewithairoute = pathname.includes('makewithai');
  const fileId = searchParams.get('fileId');

  const transcriptionNavLinkRef = useRef<HTMLAnchorElement>(null);
  const { setStepIndex, activeNavLink, setActiveNavLink } =
    useOnboardingStore();
  const { isTourOpen } = useJoyride();

  const { setIsVideoAttaching } = useChatStore(['setIsVideoAttaching']);
  const { reset: resetChatroom } = useChatroomStore();
  const { resetValues: resetFiles } = useFileStore();
  const { reset } = useAppEvents(['reset']);
  const { resetChatWithVideo } = useChatWithVideo();

  const { isChaptersTabDisabled } = useChapterData(processId);

  const handleNavigatePage = () => {
    if (state?.prevPath) {
      navigate(state?.prevPath);
      return;
    }
    // navigate('/home');
    resetMainStore();
    reset();
    resetChatWithVideo();
    resetChatroom();
    resetFiles();
    setIsVideoAttaching(false);
    setShowPdfViewer(false);
    setActivePdfID(undefined);

    window.location.href = MAIN_ROUTES.HOME;
  };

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
    <div
      className={cn(
        'bg-background-main text-text-paragraph h-[48px] border-b-[1px] border-stroke-card flex justify-between items-center',
        !isApplyModalOpen &&
          !isInactiveModalOpen &&
          !modalConfig.modalOpen &&
          !speakerModalOpen &&
          !makewithairoute &&
          'relative z-[60]',
      )}
    >
      <div className="p-2">
        <Button
          variant="ghost"
          icon={<Icon.Back className="size-[1.5rem]" />}
          id="transcript-back-button"
          className="hover:bg-hover-card hover:text-icon-main"
          size="sm"
          onClick={handleNavigatePage}
        />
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
                    <Icon.MagicWand className="w-4 h-4" />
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
                    setShowVideo(!showVideo);
                    setShowChatroom(false);
                    setShowTranscriptWithCC(false);
                    setShowNotes(false);
                    setShowPip(false);
                  }}
                >
                  <Icon.Video2NoBG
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
                  <Icon.ChatBubbleIcon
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
                  <Icon.Note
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
                  <Icon.SpeechToText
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
        <HighlightSelection />

        <div className="flex items-center justify-center">
          <TrancriptionDownloadButton />

          {!makewithairoute && (
            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger asChild>
                <Button
                  id="transcription-hide-unhide-video"
                  variant="ghost"
                  className="bg-red-500/0 hover:bg-hover-icon"
                  icon={
                    <Icon.VideoToggle
                      className={cn(
                        'w-[1.4rem] text-icon-main',
                        showVideo && 'rotate-180 scale-y-[-1] text-primary-500',
                      )}
                    />
                  }
                  onClick={() => {
                    setIsVideoPlaying(false);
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
