/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { ModeToggle } from '@/components/ui/mode-toggle';
import useMoveTime from '@/hooks/useMoveTime';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useVideoStore } from '@/zustand/stores';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { SearchIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { Flex } from '../../Wrappers';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import HighlightSelection from '../HighlightSelection';
import TranscriptInProgressModal from '../TranscriptInProgressModal';
import TrancriptionDownloadButton from '../TranscriptionDownloadButton';

/**
 * Manages the header for the video transcription interface.
 * It handles the display and interaction elements related to video transcription features.
 */
const TranscriptionsHeader = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    showChatroom,
    showTranscriptWithCC,
    setShowTranscriptWithCC,
    showNotes,
    setShowNotes,
    setIsHighlightedText,
    setShowChatroom,
    isTranscriptEditing,
    isTranslationsEditing,
  } = transcribeStore([
    'showChatroom',
    'showTranscriptWithCC',
    'setShowTranscriptWithCC',
    'showNotes',
    'setShowNotes',
    'setIsHighlightedText',
    'setShowChatroom',
    'transcriptDetails',
    'isTranscriptEditing',
    'isTranslationsEditing',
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
    isFindAndReplaceModalOpen,
    setIsFindAndReplaceModalOpen,
  } = useMainStore([
    'resetMainStore',
    'setActivePdfID',
    'setShowPdfViewer',
    'setModalConfig',
    'showPdfViewer',
    'setShowMakeWithAiContent',
    'isInactiveModalOpen',
    'modalConfig',
    'isFindAndReplaceModalOpen',
    'setIsFindAndReplaceModalOpen',
  ]);
  const { setShowVideo, showVideo, setShowPip, setIsVideoPlaying } =
    videoPlayerStore([
      'setShowVideo',
      'showVideo',
      'setShowPip',
      'setIsVideoPlaying',
    ]);

  const { status } = useVideoStore(['status']);

  const { videoControls } = useMoveTime();
  const { isApplyModalOpen } = useIdiomsStore(['isApplyModalOpen']);
  const { state, search, pathname } = useLocation();
  const navigate = useNavigate();

  const makewithsalinaroute = pathname.includes('makewithsalina');
  const fileId = searchParams.get('fileId');
  const transcriptionNoData = searchParams.get('status') === 'no_speech';

  const transcriptionNavLinkRef = useRef<HTMLAnchorElement>(null);
  const { activeNavLink, setActiveNavLink } = useOnboardingStore();

  const { setIsVideoAttaching, uploadFileModalOpen } = useChatStore([
    'setIsVideoAttaching',
    'uploadFileModalOpen',
  ]);
  const { reset: resetChatroom } = useChatroomStore();
  const { resetValues: resetFiles } = useFileStore();
  const { reset } = useAppEvents(['reset']);
  const { resetChatWithVideo } = useChatWithVideo();

  const handleNavigatePage = () => {
    if (state?.prevPath) {
      navigate(state?.prevPath);
      return;
    }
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
    } else if (activeNavLink === 'chapter') {
      (
        document.querySelector('#transcription-navlink-chapter') as HTMLElement
      )?.click();
      setActiveNavLink(null);
    } else if (activeNavLink === 'makewithsalina') {
      (
        document.querySelector(
          '#transcription-navlink-makewithsalina',
        ) as HTMLElement
      )?.click();
      setActiveNavLink(null);
    }
  }, [activeNavLink, setActiveNavLink]);

  useEffect(() => {
    setIsHighlightedText(false);
  }, []);

  return (
    <div
      className={cn(
        'bg-nav-main text-text-paragraph h-[48px] flex justify-between items-center mb-2',
        !isApplyModalOpen &&
          !isInactiveModalOpen &&
          !modalConfig.modalOpen &&
          !speakerModalOpen &&
          !makewithsalinaroute &&
          !transcriptionNoData &&
          !uploadFileModalOpen &&
          'relative z-[60]',
      )}
    >
      <div className="flex items-center gap-2">
        <div className="pl-3 flex items-center">
          <TooltipWrapper side="bottom" content="Back">
            <Button
              variant="ghost"
              icon={<Icon.Back className="size-4 mt-1" />}
              id="transcript-back-button"
              className="hover:bg-hover-dropdown hover:text-icon-main px-2"
              size="sm"
              onClick={handleNavigatePage}
            />
          </TooltipWrapper>
        </div>
        <div className="flex items-center h-full gap-6 bg-red-500/0">
          {transcriptionLang.newVideoLinks.map((link) => {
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
                    const isDefaultActive =
                      link.path === 'transcription' &&
                      !pathname.includes('makewithsalina') &&
                      !pathname.includes('chapter');

                    const active =
                      isActive || isDefaultActive
                        ? `transcription-navlink-${link.path} text-text-transcript-header-active after:content-[""] after:w-full after:h-[.1rem] after:bg-text-transcript-header-active after:absolute after:-bottom-[14px] after:left-[0] z-[50] after:rounded-full font-semibold`
                        : '';

                    return `${active} block hover:text-accent-main`; // style for active route
                  }}
                  to={`${activeNavLink === 'transcription' ? 'transcription' : link.path}${search}`}
                  state={{ ...state }}
                  onClick={(e) => {
                    if (
                      status !== 'complete' &&
                      (link.path === 'makewithsalina' ||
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

                    if (
                      link.path !== 'makewithsalina' &&
                      showTranscriptWithCC === true
                    ) {
                      setShowTranscriptWithCC(false);
                    }
                  }}
                >
                  {link.path === 'makewithsalina' ? (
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
      </div>

      <div className="flex items-center w-[25rem] h-full border-x border-stroke-card px-6">
        <TooltipWrapper side="bottom" content="Search">
          <div
            className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300"
            onClick={() =>
              setIsFindAndReplaceModalOpen(!isFindAndReplaceModalOpen)
            }
          >
            <SearchIcon
              size={20}
              className="aspect-square text-[#7B7B80] cursor-pointer m-1"
            />
          </div>
        </TooltipWrapper>
      </div>

      <div className="flex items-center h-full gap-6 bg-red-500/0">
        <p
          // id="transcription-header-route-makewithsalina"
          key="transcription-header-key-makewithsalina"
          className={cn(
            'h-full flex items-center relative text-[.9rem] text-sm whitespace-nowrap text-text-transcript-header',
          )}
        >
          <NavLink
            end
            key="learn-nav-outlet-makewithsalina"
            id="transcription-navlink-makewithsalina"
            className={({ isActive }) => {
              const active = isActive
                ? `transcription-navlink-makewithsalina text-text-transcript-header-active after:content-[""] after:w-full after:h-[.1rem] after:bg-text-transcript-header-active after:absolute after:-bottom-[1px] after:left-[0] z-[50] after:rounded-full font-semibold`
                : '';

              return `${active} block hover:text-accent-main`; // style for active route
            }}
            to={`${activeNavLink === 'transcription' ? 'transcription' : MAIN_ROUTES.MAKE_WITH_AI}${search}`}
            state={{ ...state }}
            onClick={(e) => {
              if (fileId === null && makewithsalinaroute) {
                setModalConfig({
                  modalChildren: (
                    <TranscriptInProgressModal
                      path="Make with Salina"
                      isFor="transcript"
                    />
                  ),
                  modalOpen: true,
                  modalClass: 'w-full max-w-[495px]',
                });
                e.preventDefault();
              }
            }}
          >
            <span className="flex gap-1 select-none">
              <Icon.MagicWand className="w-4 h-4" />
              Make With Salina
            </span>
          </NavLink>
        </p>
      </div>

      <div className="border-x border-stroke-card px-4 xl:px-10 h-full items-center justify-center mx-2">
        <Flex className="gap-6 h-full items-center">
          <TooltipWrapper
            side="bottom"
            content={!showChatroom ? 'Show chat' : 'Hide chat'}
          >
            <div
              className={cn(
                'cursor-pointer p-0.5 rounded-md hover:bg-hover-dropdown duration-300',
                showChatroom && 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
              )}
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
          </TooltipWrapper>

          <TooltipWrapper
            side="bottom"
            content={!showNotes ? 'Show notes' : 'Hide notes'}
          >
            <div
              className={cn(
                'p-0.5 rounded-md cursor-pointer hover:bg-hover-dropdown duration-300',
                showNotes && 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
              )}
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
          </TooltipWrapper>

          <TooltipWrapper
            side="bottom"
            content={
              !showTranscriptWithCC ? 'Show transcript' : 'Hide transcript'
            }
          >
            <div
              className={cn(
                'p-0.5 rounded-md cursor-pointer hover:bg-hover-dropdown duration-300',
                !makewithsalinaroute && 'pointer-events-none opacity-50',
                showTranscriptWithCC && 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
              )}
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
          </TooltipWrapper>
        </Flex>
      </div>

      <div className="flex items-center justify-end h-full gap-2 bg-red-500/0">
        <HighlightSelection />

        <div className="flex items-center justify-center gap-2">
          <TrancriptionDownloadButton
            disableClick={isTranscriptEditing || isTranslationsEditing}
          />

          <TooltipWrapper
            side="bottom"
            content={showVideo ? 'Hide video' : 'Show video'}
          >
            <Button
              id="transcription-hide-unhide-video"
              variant="ghost"
              className={cn(
                'bg-red-500/0 hover:bg-hover-icon p-2',
                showVideo && 'bg-[#F9DCDA] hover:bg-[#F9DCDA]',
              )}
              icon={
                <Icon.VideoToggle
                  className={cn(
                    'w-5 h-5 text-icon-main',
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
                setShowTranscriptWithCC(false);

                videoControls({ play: false });
              }}
            />
          </TooltipWrapper>
        </div>

        <ModeToggle
          disableClick={isTranscriptEditing || isTranslationsEditing}
        />
      </div>
    </div>
  );
};

export default TranscriptionsHeader;
