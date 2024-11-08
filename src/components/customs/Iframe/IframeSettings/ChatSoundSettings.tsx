import { Switch } from '@/components/ui/switch';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { useSearchParams } from 'react-router-dom';

// type Props = {
//   parentStyle?: string;
//   labelStyle?: string;
// };

const ChatSoundSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const chatSoundFromParams = searchParams.get('chatSound') === 'true';

  const handleSetSound = (checked: string) => {
    setSearchParams(
      (prev) => {
        prev.set('chatSound', checked);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium self-center">
        {IframeSettingsLang.ChatSound.label}
      </p>
      <div className="flex items-center gap-3">
        <Switch
          checked={chatSoundFromParams}
          onCheckedChange={(checked) => handleSetSound(`${checked}`)}
          className="w-[3rem] h-[1.5rem] "
          thumb="aspect-square w-[1.1rem] h-[1.1rem] data-[state=checked]:translate-x-[1.6rem] data-[state=unchecked]:translate-x-[.1rem]"
        />
        <p className="font-semibold text-[1.1rem]">On</p>
      </div>
    </div>
  );
};

export default ChatSoundSettings;
