/* eslint-disable @typescript-eslint/no-use-before-define */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import DetectSpeakerButton from '../DetectSpeakerButton';
import HeaderLink from '../HeaderLink';
import SearchButtonForTranscript from '../SearchButtonForTranscript';
import SentencesHeader from '../SentencesHeader';
import TranscriptSelector from '../TranscriptSelector';
import VideoTranslateButton from '../VideoTranslateButton';
import EditingToolbarHeader from './EditingToolbarHeader';
import VersionHistoryDropdown from './VersionHistoryDropdown';

const TranscriptPanelHeader = () => {
  /**  ******************* HOOKS ******************* */

  const {
    setIsTranscriptEditing,
    isTranscriptEditing,
    isTranslationsEditing,
    setActiveSidePannel,
    activeSidePannel,
  } = transcribeStore([
    'setIsTranscriptEditing',
    'isTranscriptEditing',
    'isTranslationsEditing',
    'setActiveSidePannel',
    'activeSidePannel',
  ]);

  const { status } = useVideoStore(['status']);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { isTranslatingTranscript, hideTranslatedData } = useTranslatedStore([
    'isTranslatingTranscript',
    'hideTranslatedData',
  ]);

  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId');
  const translationLanguageFromParams = searchParams.get('translationLanguage');

  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  /**  ******************* HOOKS ******************* */

  useEffect(() => {
    if (
      !pathname.includes(MAIN_ROUTES.MAKE_WITH_AI) &&
      activeSidePannel.includes('transcript')
    ) {
      setActiveSidePannel(['video']);
    }
  }, [pathname, activeSidePannel, setActiveSidePannel]);

  if (isTranscriptEditing && hideTranslatedData) {
    return (
      <div
        className="scrollbar flex h-[53px] items-center justify-center !overflow-x-auto border-b-[1px] border-gray-500/50 bg-background-main px-4"
        style={
          {
            '--customPaddingX': '15px',
          } as React.CSSProperties
        }
      >
        <EditingToolbarHeader />
      </div>
    );
  }

  return (
    <div
      className="scrollbar relative z-[60] flex justify-between !overflow-x-auto border-b-[1px] border-gray-500/50 bg-background-main px-4 py-2"
      style={
        {
          '--customPaddingX': '15px',
        } as React.CSSProperties
      }
    >
      <div
        className={cn(
          'flex px-[var(--customPaddingX)]',
          (isTranscriptEditing || isTranslationsEditing) &&
            !hideTranslatedData &&
            'pointer-events-none opacity-50',
        )}
      >
        <HeaderLink />
      </div>

      <div
        className={cn(
          'flex items-center justify-center gap-2 border-x-[1px] border-gray-500/40 px-[var(--customPaddingX)]',
          (isTranscriptEditing || isTranslationsEditing) &&
            !hideTranslatedData &&
            'pointer-events-none opacity-50',
        )}
      >
        {!(
          pathname.includes(MAIN_ROUTES.MAKE_WITH_AI) ||
          pathname.includes(MAIN_ROUTES.CHAPTER)
        ) && <TranscriptSelector />}
        <VideoTranslateButtonParent />
        <SearchButtonForTranscript />

        <VersionHistoryDropdown
          processId={processIdFromParams || ''}
          isTranscribing={
            status !== 'complete' && !translationLanguageFromParams
          }
          state={!translationLanguageFromParams ? 'original' : 'translated'}
          isTranslatingTranscript={isTranslatingTranscript}
          isTranscriptEditing={isTranscriptEditing}
          isTranslationsEditing={isTranslationsEditing}
          isInPanelHeader
          disabled={translationLanguageFromParams !== null}
          hidden={translationLanguageFromParams !== null}
        />
      </div>

      <div
        className={cn(
          'flex items-center gap-4 px-[var(--customPaddingX)] max-[1820px]:gap-1',
          (isTranscriptEditing || isTranslationsEditing) &&
            !hideTranslatedData &&
            'pointer-events-none opacity-50',
        )}
      >
        {!translationLanguageFromParams && (
          <TooltipWrapper side="bottom" content="Edit Transcript">
            <Button
              id="transcript-edit-button"
              icon={
                <Icon.Edit className="aspect-square h-5 w-5 cursor-pointer text-icon-main" />
              }
              variant="ghost"
              className={cn(
                'cursor-pointer rounded-md px-2 duration-300 hover:bg-hover-dropdown',
                (status !== 'complete' ||
                  isTranscriptEditing ||
                  isTranslationsEditing) &&
                  'pointer-events-none opacity-50',
              )}
              onClick={() => {
                if (
                  pathname.includes(MAIN_ROUTES.CHAPTER) ||
                  pathname.includes(MAIN_ROUTES.MAKE_WITH_AI)
                ) {
                  navigate(
                    `${MAIN_ROUTES.VIDEO_UPLOAD}${MAIN_ROUTES.TRANSCRIPTION}${search}`,
                  );
                }

                setIsTranscriptEditing(true);
                resetReactVirtualized();
              }}
            />
          </TooltipWrapper>
        )}

        {!pathname.includes(MAIN_ROUTES.CHAPTER) &&
          !pathname.includes(MAIN_ROUTES.MAKE_WITH_AI) && (
            <SentencesHeader
              processIdFromParams={processIdFromParams}
              isTranslatingTranscript={false}
              hideTranslatedData={false}
            />
          )}

        <DetectSpeakerButton />
      </div>
    </div>
  );
};

export default memo(TranscriptPanelHeader);

const VideoTranslateButtonParent = () => {
  return <VideoTranslateButton />;
};
