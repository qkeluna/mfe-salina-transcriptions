/* eslint-disable jsx-a11y/label-has-associated-control */
import { Button, Checkbox } from '@/components/ui';
import useTranslate from '@/hooks/useTranslate';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';

const TranslateVideoButton = ({
  language,
}: {
  language: SelectedLanguage | null;
}) => {
  const { handleLanguageSelect } = useTranslate();
  const {
    setParsedCloseCaption,
    setIsWordCountMatch,
    isWordCountMatch,
    setTranslationTargetLanguage,
  } = useTranslatedStore([
    'setParsedCloseCaption',
    'setIsWordCountMatch',
    'isWordCountMatch',
    'setTranslationTargetLanguage',
  ]);

  const clickTranslate = () => {
    if (!language) return;

    setTranslationTargetLanguage(language);

    handleLanguageSelect({
      language,
      setParsedCloseCaption,
      isWordCountMatchPayload: isWordCountMatch,
    });
  };

  return (
    <div className="flex justify-end items-center gap-[2rem]">
      <div className="flex items-center gap-2 m-0 p-0">
        <Checkbox
          checked={isWordCountMatch}
          onCheckedChange={setIsWordCountMatch}
          id="match-word-count-checkbox"
        />
        <label
          htmlFor="match-word-count-checkbox"
          className="text-sm font-medium cursor-pointer leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 m-0 pt-[0.1rem]"
        >
          Match Word Count
        </label>
      </div>
      <DropdownMenuItem
        asChild
        className="rounded-[.3rem] cursor-pointer focus:bg-primary-500/90"
      >
        <Button disabled={!language} onClick={clickTranslate}>
          Translate
        </Button>
      </DropdownMenuItem>
    </div>
  );
};

export default TranslateVideoButton;
