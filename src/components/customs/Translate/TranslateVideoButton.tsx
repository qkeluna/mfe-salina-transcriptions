/* eslint-disable jsx-a11y/label-has-associated-control */
import { Button, Checkbox } from '@/components/ui';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import useMoveTime from '@/hooks/useMoveTime';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const TranslateVideoButton = ({
  language,
}: {
  language: SelectedLanguage | null;
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { setLanguageDropdownOpen, setIsTourOpen } = useOnboardingStore();

  const { jumpTime, videoControls } = useMoveTime();

  const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const {
    setIsWordCountMatch,
    isWordCountMatch,
    setTranslationTargetLanguage,
    selectedPlatform,
    setLastTranslationOrigin,
  } = useTranslatedStore([
    'setIsWordCountMatch',
    'isWordCountMatch',
    'setTranslationTargetLanguage',
    'selectedPlatform',
    'setLastTranslationOrigin',
  ]);

  const [wordMatch, setWordMatch] = useState(isWordCountMatch);

  const handleWordMatch = (checked: boolean) => {
    setWordMatch(checked);
  };

  const clickTranslate = () => {
    if (!language) return;

    const lastTranslationOrigin = searchParams.get('translationLanguage');

    if (lastTranslationOrigin) {
      setLastTranslationOrigin(lastTranslationOrigin);
    }

    setTranslationTargetLanguage(language);

    // just set the traget language in params for the useEffect hook in 'VideoTranslatedTo.tsx fired to translate to avoid calling the api twice, purpose of that useEffect is to call when reload the page'
    setSearchParams(
      (prevParams) => {
        prevParams.set(
          'translationLanguage',
          language.value.toLocaleLowerCase(),
        );

        prevParams.set(
          'translationService',
          selectedPlatform.toLocaleLowerCase(),
        );
        return prevParams;
      },
      { replace: true },
    );

    setIsWordCountMatch(wordMatch);

    // Close the language dropdown after translation is initiated
    setLanguageDropdownOpen(false);
    setIsTourOpen(false);

    sessionStorage.setItem('onboarding_in_progress', 'true');

    jumpTime({
      time: videoCurrentTime + 0.1,
    });

    videoControls({
      play: true,
      mute: true,
    });

    videoControls({
      play: false,
      mute: false,
    });
  };

  return (
    <div className="flex items-center justify-end gap-[2rem] bg-language-dropdown-nav-dark p-2">
      <div className="m-0 flex items-center gap-2 p-0">
        <Checkbox
          checked={wordMatch}
          onCheckedChange={handleWordMatch}
          id="match-word-count-checkbox"
        />
        <label
          htmlFor="match-word-count-checkbox"
          className="m-0 cursor-pointer pt-[0.1rem] text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          Match Word Count
        </label>
      </div>
      <DropdownMenuItem
        asChild
        className="cursor-pointer rounded-[.3rem] focus:bg-primary-500/90 focus:text-white focus-visible:ring-0"
      >
        <Button className="" disabled={!language} onClick={clickTranslate}>
          Translate
        </Button>
      </DropdownMenuItem>
    </div>
  );
};

export default TranslateVideoButton;
