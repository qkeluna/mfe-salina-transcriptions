import { Switch } from '@/components/ui/switch';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { useSearchParams } from 'react-router-dom';

const ButtonLabelSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const chatSoundFromParams = searchParams.get('buttonLabel') === 'true';

  const handleSetButtonLable = (checked: string) => {
    setSearchParams(
      (prev) => {
        prev.set('buttonLabel', checked);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium self-center">
        {IframeSettingsLang.ButtonLabel.label}
      </p>
      <div className="flex items-center gap-3">
        <Switch
          checked={chatSoundFromParams}
          onCheckedChange={(checked) => handleSetButtonLable(`${checked}`)}
          className="w-[3rem] h-[1.5rem] "
          thumb="aspect-square w-[1.1rem] h-[1.1rem] data-[state=checked]:translate-x-[1.6rem] data-[state=unchecked]:translate-x-[.1rem]"
        />
        <p className="font-semibold text-[1.1rem]">On</p>
      </div>
    </div>
  );
};

export default ButtonLabelSettings;
