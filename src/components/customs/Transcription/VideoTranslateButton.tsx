import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { allLanguage } from '@/lib/static/languages/Languages';
import { useJoyride } from '@/providers/JoyrideProvider';
import { useTranslatedStore, useVideoStore } from '@/zustand/stores';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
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
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'translatedProgress',
    'hideTranslatedData',
    'isReprocessingChunk',
  ]);
  // const { processStatus } = transcribeStore(['processStatus']);

  const { isTourOpen } = useJoyride();
  const { languageDropdownOpen } = useOnboardingStore();
  const { supportedLanguages } = useSupportedLanguageStore();
  const { status } = useVideoStore(['status']);
  return (
    <DropdownMenu open={isTourOpen ? languageDropdownOpen : undefined}>
      <DropdownMenuTrigger
        disabled={
          isTranslatingTranscript ||
          isReprocessingChunk ||
          // processStatus?.statusInPercentage !== '' ||
          supportedLanguages.sieve.length === 0 ||
          supportedLanguages.yandex.length === 0 ||
          status !== 'complete'
        }
        className="flex items-center gap-2 focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none"
      >
        <Button
          id="target-language-button-videotranslated"
          className="translate-button bg-background-main text-text-paragraph border-stroke-main hover:bg-hover-main hover:text-text-paragraph"
          variant="outline"
          icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
          childClass="flex-row-reverse"
        >
          {language?.label && !hideTranslatedData
            ? `${language?.label}`
            : 'Translate To'}
        </Button>
        {isTranslatingTranscript && !hideTranslatedData && (
          <div className="flex items-center gap-2 whitespace-nowrap">
            <AnimatedLoader className="text-text-paragraph" />
            <span>{translatedProgress} %</span>
          </div>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        id="language-dropdown"
        className="translate-x-4 language-dropdown"
      >
        <VideoLanguageDropdown isVideo languageOptions={allLanguage} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default memo(VideoTranslateButton);
