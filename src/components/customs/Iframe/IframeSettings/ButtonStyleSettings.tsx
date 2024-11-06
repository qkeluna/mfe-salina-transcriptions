/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';

const ButtonStyleSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const buttonStyle = searchParams.get('buttonStyle');

  const handleSetFieldStyle = (style: string) => {
    setSearchParams(
      (prev) => {
        prev.set('buttonStyle', style);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium capitalize self-center">
        {IframeSettingsLang.ButtonStyle.label}
      </p>

      <div>
        <div className="flex gap-1">
          {IframeSettingsLang.ButtonStyle.options.map((option) => {
            return (
              <label
                key={option.Id}
                htmlFor={option.Id}
                className={cn(
                  'relative capitalize rounded-md cursor-pointer py-1 pl-6 pr-2  bg-red-500/0 break-words',
                  option.value === 'line' && 'w-[10rem]',
                )}
              >
                <input
                  className="hidden"
                  type="radio"
                  name="role"
                  id={option.Id}
                  value={option.value}
                  onChange={() => handleSetFieldStyle(option.value)}
                />
                <p
                  className={cn(
                    'px-1 py-1 ',
                    option.value === 'filled' &&
                      'border-2 border-primary-500 text-primary-foreground bg-primary-500 rounded md',

                    option.value === 'outline' &&
                      'border-2 border-background-400 rounded md bg-red-500/0',
                  )}
                >
                  {option.label}
                </p>

                <div
                  className={cn(
                    'overflow-hidden aspect-square w-[1.1rem] absolute top-[50%] left-0 translate-x-[0%] -translate-y-[50%] border border-red rounded-full flex justify-center items-center p-[.1rem]',
                    // onBoardingValues.role === option.Id &&
                    //   'bg-primary-500 border-primary-500 border-2',
                  )}
                >
                  <div
                    className={cn(
                      'bg-red-500/0 aspect-square w-full rounded-full',
                      buttonStyle === option.value && 'bg-black',
                    )}
                  />
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ButtonStyleSettings;
