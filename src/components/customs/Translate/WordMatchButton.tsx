import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import useTranslate from '@/hooks/useTranslate';
import { useTranslatedStore } from '@/zustand/stores/translateStore';

const WordMatchButton = () => {
  const { createTranslateFile } = useTranslate();

  const {
    setParsedCloseCaption,
    translationTargetLanguage,
    isWordCountMatch,
    setIsWordCountMatch,
  } = useTranslatedStore([
    'setParsedCloseCaption',
    'translationTargetLanguage',
    'isWordCountMatch',
    'setIsWordCountMatch',
  ]);

  return (
    <div className="flex items-center gap-2">
      <Button
        className="hover:bg-transparent hover:text-text-paragraph"
        size="icon"
        variant="ghost"
        icon={<Icon.Reload className="w-4" />}
        onClick={() => {
          console.log('reprocess');
        }}
      />

      <Switch
        checked={isWordCountMatch}
        onCheckedChange={(value) => {
          setIsWordCountMatch(value);
          if (value) {
            createTranslateFile({
              language: translationTargetLanguage,
              setParsedCloseCaption,
              isWordCountMatchPayload: value,
            });

            return;
          }

          console.log('translate 4o');
        }}
      />
      <p>Match Word Count</p>
    </div>
  );
};

export default WordMatchButton;
