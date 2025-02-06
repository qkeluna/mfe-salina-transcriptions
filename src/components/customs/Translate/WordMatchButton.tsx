import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import useTranslate from '@/hooks/useTranslate';
import { useTranslatedStore } from '@/zustand/stores/translateStore';

const WordMatchButton = () => {
  const {
    handleLanguageSelect,
    // createTranslateFile,
    // handleGetTranslationTranscript,
    createTranslateForWordMatchCount,
  } = useTranslate();

  const {
    setParsedCloseCaption,
    translationTargetLanguage,
    isWordCountMatch,
    setIsWordCountMatch,
    isTranslatingTranscript,
    isReprocessingChunk,
  } = useTranslatedStore([
    'setParsedCloseCaption',
    'translationTargetLanguage',
    'isWordCountMatch',
    'setIsWordCountMatch',
    'isTranslatingTranscript',
    'isReprocessingChunk',
  ]);

  return (
    <div className="flex items-center gap-2">
      <Button
        className="hover:bg-transparent hover:text-text-paragraph"
        size="icon"
        variant="ghost"
        icon={<Icon.Reload className="w-4" />}
        disabled={isTranslatingTranscript || isReprocessingChunk}
        onClick={() => {
          createTranslateForWordMatchCount({
            language: translationTargetLanguage,
            setParsedCloseCaption,
            isWordCountMatchPayload: isWordCountMatch,
            reprocess: true,
          });
        }}
      />

      <Switch
        disabled={isTranslatingTranscript || isReprocessingChunk}
        checked={isWordCountMatch}
        onCheckedChange={(value) => {
          setIsWordCountMatch(value);

          handleLanguageSelect({
            language: translationTargetLanguage,
            setParsedCloseCaption,
            isWordCountMatchPayload: value,
            reprocess: true,
          });

          // handleGetTranslationTranscript({
          //   language: translationTargetLanguage,
          //   setParsedCloseCaption,
          //   isWordCountMatchPayload: value,
          //   reprocess: true,
          // });
        }}
      />
      <p className="text-[.85rem] whitespace-nowrap">Word Match</p>
    </div>
  );
};

export default WordMatchButton;
