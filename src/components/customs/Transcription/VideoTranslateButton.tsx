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
import { useJoyride } from '@/providers/JoyrideProvider';
import {
  transcribeStore,
  useTranslatedStore,
  useVideoStore,
} from '@/zustand/stores';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { memo, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import VideoLanguageDropdown from '../Translate/VideoLanguageDropdown';

type Language = {
  label: string;
  value: string;
};

type Props = {
  combinedSupportedLanguage: Language[];
};

const VideoTranslateButton = ({ combinedSupportedLanguage }: Props) => {
  const [searchParams] = useSearchParams();

  const translationLanguageFromParams = searchParams.get('translationLanguage');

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
  const { videoDetails } = transcribeStore(['videoDetails']);

  const { isTourOpen } = useJoyride();
  const { languageDropdownOpen } = useOnboardingStore();
  const { status, initialVideoLanguage } = useVideoStore([
    'status',
    'initialVideoLanguage',
  ]);

  const shouldTruncateHeader = useMediaQuery('(max-width: 1820px)');

  return (
    <DropdownMenu open={isTourOpen ? languageDropdownOpen : undefined}>
      <DropdownMenuTrigger
        id="target-language-button-videotranslated-trigger"
        data-tour-element="language-dropdown-trigger"
        disabled={
          isTranslatingTranscript ||
          isReprocessingChunk ||
          isReprocessingTranslation ||
          status !== 'complete'
        }
        className="flex items-center gap-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
      >
        <Button
          id="target-language-button-videotranslated"
          className="translate-button border-stroke-main bg-background-main text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
          variant="outline"
          icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
          childClass="flex-row-reverse"
        >
          <div className="flex items-center gap-1">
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
          </div>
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
        align="start"
        alignOffset={-15}
        className="language-dropdown translate-x-4 p-0"
        data-tour-element="language-dropdown"
      >
        <VideoLanguageDropdown isVideo languageOptions={allLanguage} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default memo(VideoTranslateButton);
