import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';

const AvatarSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const avatarFromParams = searchParams.get('avatar');

  const handleSetAvatar = (avatar: string) => {
    setSearchParams(
      (prev) => {
        prev.set('avatar', avatar);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium self-center">
        {IframeSettingsLang.Avatar.label}
      </p>

      <div className="flex gap-1">
        {IframeSettingsLang.Avatar.options.map((option) => {
          return (
            <label
              key={option.Id}
              htmlFor={option.Id}
              className={cn(
                'relative capitalize rounded-md cursor-pointer py-1 pl-6 pr-2  bg-red-500/0 break-words',
              )}
            >
              <input
                className="hidden"
                type="radio"
                name="role"
                id={option.Id}
                value={option.value}
                onChange={() => handleSetAvatar(option.value)}
              />
              {option.label}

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
                    avatarFromParams === option.value && 'bg-black',
                  )}
                />
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default AvatarSettings;
