import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { Switch } from '@/components/ui/switch';
import useTranslate from '@/hooks/useTranslate';
import { cn } from '@/lib/utils';
import { MenuType } from '@/zustand/stores/idiomsStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';

interface Props {
  isInSentenceTranslated?: boolean;
  isInDropdown?: boolean;
  selectedMenu?: MenuType;
}

const WordMatchButton = ({
  isInSentenceTranslated,
  isInDropdown,
  selectedMenu,
}: Props) => {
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
    if (isWordCountMatch) {
      return 'Matched';
    }
    return 'Match word count';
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

      {isInSentenceTranslated &&
      (!isWordCountMatch || selectedMenu === 'figurative language') ? (
        <HoverCard>
          <HoverCardTrigger>
            <Switch
              className="mt-1"
              disabled={
                isTranslatingTranscript ||
                isReprocessingChunk ||
                isWordCountLoading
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
              }}
            />
          </HoverCardTrigger>
          {isInSentenceTranslated &&
            (!isWordCountMatch || selectedMenu === 'figurative language') && (
              <HoverCardContent
                className="px-2 py-1 text-start w-fit"
                align="center"
              >
                Match Word Count
              </HoverCardContent>
            )}
        </HoverCard>
      ) : (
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
      )}

      <p
        className={cn(
          'text-[.85rem] whitespace-nowrap',
          isInSentenceTranslated && isWordCountMatch && 'order-2',
          isInSentenceTranslated &&
            (!isWordCountMatch || selectedMenu === 'figurative language') &&
            'hidden',
        )}
      >
        {renderText()}
      </p>
    </div>
  );
};

export default WordMatchButton;
