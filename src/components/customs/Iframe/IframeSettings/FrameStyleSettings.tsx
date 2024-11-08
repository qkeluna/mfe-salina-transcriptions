/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { CheckOutlined } from '@/assets/icons';
import { Input } from '@/components/ui';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';

const FrameStyleSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const frameStyleFromParams = searchParams.get('frameStyle');
  const frameThemeFromParams = searchParams.get('frameTheme');
  const frameThicknessFromParams = searchParams.get('frameThickness');
  const frameStyleRadiusFromParams = searchParams.get('frameRadius');

  const handleIsFrameStyle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    setSearchParams(
      (prev) => {
        prev.set('frameStyle', value);
        return prev;
      },
      { replace: true },
    );
  };

  const handleSetFrameTheme = (color: string) => {
    setSearchParams(
      (prev) => {
        prev.set('frameTheme', color);
        return prev;
      },
      { replace: true },
    );
  };

  const handleSetFrameThickness = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    setSearchParams(
      (prev) => {
        prev.set('frameThickness', value);
        return prev;
      },
      { replace: true },
    );
  };

  const handleSetFrameRadius = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    setSearchParams(
      (prev) => {
        prev.set('frameRadius', value);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium">{IframeSettingsLang.Frame.style.label}</p>

      <div className="space-y-[1.5rem]">
        <div className="flex gap-1">
          {IframeSettingsLang.Frame.style.options.map((option) => {
            return (
              <label
                key={option.Id}
                htmlFor={option.Id}
                className={cn(
                  'relative capitalize rounded-md cursor-pointer py-1 w-[4rem] break-words bg-red-500/0 flex justify-center items-center',
                )}
              >
                <input
                  className="hidden"
                  type="radio"
                  name="role"
                  id={option.Id}
                  value={option.value}
                  onChange={handleIsFrameStyle}
                />
                {option.label}

                <div
                  className={cn(
                    'overflow-hidden aspect-square w-[1.1rem] absolute top-[50%] left-0 translate-x-[0%] -translate-y-[50%] border border-red rounded-full flex justify-center items-center p-[.1rem]',
                  )}
                >
                  <div
                    className={cn(
                      'bg-red-500/0 aspect-square w-full rounded-full',
                      frameStyleFromParams === option.value && 'bg-black',
                    )}
                  />
                </div>
              </label>
            );
          })}
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          {IframeSettingsLang.Theme.options.map((option) => {
            return (
              <div
                key={`Iframe-theme-${option.id}`}
                className="aspect-square rounded-full relative w-[1.5rem] cursor-pointer"
                style={{
                  backgroundColor: option.color,
                }}
                onClick={() => handleSetFrameTheme(option.color)}
              >
                <p
                  className={cn(
                    'absolute invisible top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
                    option.color === frameThemeFromParams && 'visible',
                  )}
                >
                  <CheckOutlined
                    color={
                      frameThemeFromParams === '#EBEAE9' ? 'black' : '#ffffff'
                    }
                    height={25}
                    width={25}
                    className="text-black font-bold"
                  />
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex gap-5">
          <div className="space-y-2">
            <p>{IframeSettingsLang.Frame.style.thickness}</p>
            <Input
              className="w-[5rem] text-center"
              value={frameThicknessFromParams!}
              onChange={handleSetFrameThickness}
            />
          </div>

          <div className="space-y-2">
            <p>{IframeSettingsLang.Frame.style.corner}</p>
            <Input
              className="w-[5rem] text-center"
              value={frameStyleRadiusFromParams!}
              onChange={handleSetFrameRadius}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrameStyleSettings;
