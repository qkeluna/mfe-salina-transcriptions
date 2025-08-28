/* eslint-disable @typescript-eslint/no-use-before-define */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import {
  transcribeStore,
  useTranslatedStore,
  useVideoStore,
} from '@/zustand/stores';
import { memo, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import DetectSpeakerButton from '../DetectSpeakerButton';
import HeaderLink from '../HeaderLink';
import SearchButtonForTranscript from '../SearchButtonForTranscript';
import SentencesHeader from '../SentencesHeader';
import TranscriptSelector from '../TranscriptSelector';
import VideoTranslateButton from '../VideoTranslateButton';
import { Language } from './TranslationsHeader';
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

  const { isTranslatingTranscript } = useTranslatedStore([
    'isTranslatingTranscript',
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
  return (
    <div
      className="scrollbar flex justify-between !overflow-x-auto border-b-[1px] border-gray-500/50 bg-background-main px-4 py-2"
      style={
        {
          '--customPaddingX': '15px',
        } as React.CSSProperties
      }
    >
      <div className="flex px-[var(--customPaddingX)]">
        <HeaderLink />
      </div>

      <div className="flex items-center justify-center gap-2 border-x-[1px] border-gray-500/40 px-[var(--customPaddingX)]">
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
        />
      </div>

      <div className="flex items-center gap-4 px-[var(--customPaddingX)] max-[1820px]:gap-1">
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
                status !== 'complete' && 'pointer-events-none opacity-50',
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
              }}
            />
          </TooltipWrapper>
        )}

        <SentencesHeader
          processIdFromParams={processIdFromParams}
          isTranslatingTranscript={false}
          hideTranslatedData={false}
        />

        <DetectSpeakerButton />
      </div>
    </div>
  );
};

export default memo(TranscriptPanelHeader);

const VideoTranslateButtonParent = () => {
  const googleLanguagesMemo = useMemo(() => {
    if (allLanguage && allLanguage.length > 0) {
      const transformedData = allLanguage
        .map((item: SelectedLanguage) => ({
          label: item.label,
          value: item.value,
        }))
        .sort((a: SelectedLanguage, b: SelectedLanguage) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        });

      return transformedData;
    }
    return [];
  }, [allLanguage]);

  const combinedSupportedLanguage: Language[] = useMemo(() => {
    const combined = [
      // ...sieveLanguagesMemo,
      // ...yandexLanguagesMemo,
      ...googleLanguagesMemo,
    ];
    const uniqueLanguages = new Map();

    combined.forEach((language) => {
      uniqueLanguages.set(language.value, language);
    });

    return Array.from(uniqueLanguages.values()).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [allLanguage]);

  return (
    <VideoTranslateButton
      combinedSupportedLanguage={combinedSupportedLanguage}
    />
  );
};
