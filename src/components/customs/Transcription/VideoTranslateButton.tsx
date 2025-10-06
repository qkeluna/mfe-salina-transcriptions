/* eslint-disable no-nested-ternary */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import useMediaQuery from '@/hooks/useMediaQuery';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import VideoLanguageDropdown from '../Translate/VideoLanguageDropdown';

type Language = {
  label: string;
  value: string;
};

type Props = {
  isInReprocessModal?: boolean;
};

const VideoTranslateButton = ({ isInReprocessModal }: Props) => {
  const [searchParams] = useSearchParams();

  const translationLanguageFromParams = searchParams.get('translationLanguage');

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

  const language = useMemo(() => {
    if (translationLanguageFromParams) {
      return combinedSupportedLanguage.find(
        (lang) => lang.value === translationLanguageFromParams,
      );
    }

    return null;
  }, [translationLanguageFromParams, combinedSupportedLanguage]);

  const {
    isTranslatingTranscript,
    translatedProgress,
    hideTranslatedData,
    isReprocessingChunk,
    isReprocessingTranslation,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'translatedProgress',
    'hideTranslatedData',
    'isReprocessingChunk',
    'isReprocessingTranslation',
  ]);
  const { videoDetails, isTranscriptEditing, isTranslationsEditing } =
    transcribeStore([
      'videoDetails',
      'isTranscriptEditing',
      'isTranslationsEditing',
    ]);

  const { isTourOpen } = useJoyride();
  const { languageDropdownOpen } = useOnboardingStore();
  const { status, initialVideoLanguage } = useVideoStore([
    'status',
    'initialVideoLanguage',
  ]);

  const [closeDropdown, setCloseDropdown] = useState(false);

  const shouldTruncateHeader = useMediaQuery('(max-width: 1820px)');

  const renderLanguage = useMemo(() => {
    if (isInReprocessModal) {
      return (
        <span>
          {videoDetails?.transcribe_language ||
            initialVideoLanguage ||
            'English'}
        </span>
      );
    }
    return (
      <>
        <span>
          {shouldTruncateHeader
            ? ellipseText(
                videoDetails?.transcribe_language ||
                  initialVideoLanguage ||
                  'English',
                3,
              )
            : videoDetails?.transcribe_language ||
              initialVideoLanguage ||
              'English'}
        </span>
        <span>
          <Icon.ArrowDataTransfer className="h-6 w-6 text-icon-main" />
        </span>
        {language?.label && !hideTranslatedData
          ? shouldTruncateHeader
            ? ellipseText(language?.label, 4)
            : language?.label
          : shouldTruncateHeader
            ? ellipseText('Translate To', 4)
            : 'Translate To'}
      </>
    );
  }, [videoDetails?.transcribe_language, initialVideoLanguage]);

  useEffect(() => {
    const closeLanguageDropdown = () => {
      setCloseDropdown(true);
    };

    document.addEventListener('close-language-dropdown', closeLanguageDropdown);

    return () => {
      document.removeEventListener(
        'close-language-dropdown',
        closeLanguageDropdown,
      );
    };
  }, []);

  return (
    <DropdownMenu
      open={
        isTourOpen
          ? languageDropdownOpen
          : isInReprocessModal
            ? closeDropdown
            : undefined
      }
      onOpenChange={(open) => {
        if (isInReprocessModal) {
          setCloseDropdown(open);
        }
      }}
    >
      <DropdownMenuTrigger
        id="target-language-button-videotranslated-trigger"
        data-tour-element="language-dropdown-trigger"
        disabled={
          isTranslatingTranscript ||
          isReprocessingChunk ||
          isReprocessingTranslation ||
          status !== 'complete' ||
          isTranscriptEditing ||
          isTranslationsEditing
        }
        className={cn(
          'flex items-center gap-2 rounded-md focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
          (isTranslationsEditing || isTranscriptEditing) &&
            'bg-background-main disabled:bg-hover-disabled disabled:opacity-100',
        )}
      >
        <Button
          id="target-language-button-videotranslated"
          className={cn(
            'translate-button border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph',
            isInReprocessModal && 'w-full',
            (isTranslationsEditing || isTranscriptEditing) &&
              'bg-transparent disabled:bg-hover-disabled',
          )}
          variant="outline"
          icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
          childClass={cn(
            'flex-row-reverse',
            isInReprocessModal && 'justify-between',
          )}
        >
          <div className="flex items-center gap-1">{renderLanguage}</div>
        </Button>

        {isTranslatingTranscript && !hideTranslatedData && (
          <div className="flex items-center gap-2 whitespace-nowrap text-text-paragraph">
            <AnimatedLoader className="text-text-paragraph" />
            <span>{translatedProgress} %</span>
          </div>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        id="language-dropdown"
        align="center"
        alignOffset={isInReprocessModal ? undefined : -15}
        className="language-dropdown translate-x-4 bg-language-dropdown-nav p-0"
        data-tour-element="language-dropdown"
        side={isInReprocessModal ? 'bottom' : undefined}
      >
        <VideoLanguageDropdown
          isVideo
          languageOptions={allLanguage}
          isInReprocessModal={isInReprocessModal}
          onCloseDropdown={() => setCloseDropdown(false)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default memo(VideoTranslateButton);
