import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import useTranslate from '@/hooks/useTranslate';
import { cn } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores/translateStore';

interface Props {
  isInSentenceTranslated?: boolean;
  isInDropdown?: boolean;
}

const WordMatchButton = ({ isInSentenceTranslated, isInDropdown }: Props) => {
  const { handleLanguageSelect, createTranslateForWordMatchCount } =
    useTranslate();

  const {
    setParsedCloseCaption,
    translationTargetLanguage,
    isWordCountMatch,
    setIsWordCountMatch,
    isTranslatingTranscript,
    isReprocessingChunk,
    isWordCountLoading,
    setIsWordCountLoading,
  } = useTranslatedStore([
    'setParsedCloseCaption',
    'translationTargetLanguage',
    'isWordCountMatch',
    'setIsWordCountMatch',
    'isTranslatingTranscript',
    'isReprocessingChunk',
    'isWordCountLoading',
    'setIsWordCountLoading',
  ]);

  const renderText = () => {
    if (isInSentenceTranslated && isWordCountMatch) {
      return 'Matched';
    }
    return 'Match Word Count';
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        className={cn(
          'hover:bg-transparent hover:text-text-paragraph',
          isInDropdown && 'hidden',
          isInSentenceTranslated && isWordCountMatch && 'order-3',
        )}
        size="icon"
        variant="ghost"
        icon={<Icon.Reload className="w-4" />}
        disabled={
          isTranslatingTranscript || isReprocessingChunk || isWordCountLoading
        }
        onClick={async () => {
          setIsWordCountLoading(true);
          await createTranslateForWordMatchCount({
            language: translationTargetLanguage,

            setParsedCloseCaption,
            isWordCountMatchPayload: isWordCountMatch,
            reprocess: true,
          });

          setIsWordCountLoading(false);
        }}
      />

      <Switch
        className={cn(
          '',
          isInSentenceTranslated && isWordCountMatch && 'order-1',
        )}
        disabled={
          isTranslatingTranscript || isReprocessingChunk || isWordCountLoading
        }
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
      <p
        className={cn(
          'text-[.85rem] whitespace-nowrap',
          isInSentenceTranslated && isWordCountMatch && 'order-2',
          isInSentenceTranslated && !isWordCountMatch && 'hidden',
        )}
      >
        {renderText()}
      </p>
    </div>
  );
};

export default WordMatchButton;
