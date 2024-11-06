import { Textarea } from '@/components/ui/textarea';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { useSearchParams } from 'react-router-dom';

const WelcomeTextSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const welcomeTextFromParams = searchParams.get('welcomeText');

  const handleSetMessage = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { value } = e.target;

    setSearchParams(
      (prev) => {
        prev.set('welcomeText', value);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium">{IframeSettingsLang.Welcome.label}</p>

      <Textarea
        className="border-[.05rem] border-gray-500 rounded-md w-[90%]"
        name=""
        id=""
        value={welcomeTextFromParams!}
        onChange={handleSetMessage}
        rows={4}
      />
    </div>
  );
};

export default WelcomeTextSettings;
