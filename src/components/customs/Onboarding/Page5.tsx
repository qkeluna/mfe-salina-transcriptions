/* eslint-disable import/no-cycle */
import { ONBOARDING } from '@/lib/lang/onboardingLang';
import { cn } from '@/lib/utils';
import { CheckOutlined } from '@/assets/icons';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { useEffect, useRef } from 'react';
import { Input } from '@/components/ui';

const Page5 = () => {
  // const platforms = ONBOARDING.FifthPage.Options;

  const addPlatformRef = useRef<HTMLInputElement | null>(null);
  const containerPlatformRef = useRef<HTMLDivElement | null>(null);

  const { onBoardingValues, setOnboardingValues, platforms, setPlatforms } =
    useOnboardingStore();

  const scrollToBottom = () => {
    if (containerPlatformRef.current) {
      const { scrollHeight, clientHeight } = containerPlatformRef.current;

      const scrollBy = scrollHeight - clientHeight + 600;

      containerPlatformRef.current.scrollTo({
        top: scrollBy,
        behavior: 'smooth',
      });
    }
  };

  const handleChange = (id: string) => {
    const selectedPlatforms = onBoardingValues.platforms;

    if (!selectedPlatforms?.includes(id)) {
      setOnboardingValues({ platforms: [...selectedPlatforms!, id] });
      return;
    }
    setOnboardingValues({
      platforms: selectedPlatforms?.filter((platform) => platform !== id),
    });
  };

  const handleEnterKeyPress = (event: any) => {
    if (event.key === 'Enter') {
      if (addPlatformRef.current) {
        const newPlatform = addPlatformRef.current.value.trim();

        if (!newPlatform) return;

        const newPlatformObject = {
          Title: newPlatform,
          Id: newPlatform.toLocaleLowerCase(),
          value: newPlatform.toLocaleLowerCase(),
        };

        const allPlatforms = platforms.map((role) => role.Id);

        if (allPlatforms.includes(newPlatformObject.Id)) return;

        setOnboardingValues({
          platforms: [...onBoardingValues.platforms!, newPlatformObject.Id],
        });

        setPlatforms(newPlatformObject);
      }
    }
  };

  useEffect(() => {
    if (addPlatformRef.current && addPlatformRef.current.value) {
      addPlatformRef.current.value = '';
      scrollToBottom();
    }
  }, [platforms]);

  return (
    <div className="space-y-6">
      <h1 className="font-semibold text-2xl text-center">
        {ONBOARDING.FifthPage.Heading}
      </h1>

      <p className="text-center font-medium">
        {ONBOARDING.FifthPage.SubHeading}
      </p>

      <div
        ref={containerPlatformRef}
        className="grid gap-2 max-h-[18rem] bg-red-500/0 overflow-auto pr-3 mt-2 scrollbar"
      >
        {platforms.map((option) => {
          return (
            <label
              key={option.Id}
              htmlFor={option.Id}
              className={cn(
                ' relative rounded-md cursor-pointer py-1 px-8 text-[1rem] font-medium',
              )}
            >
              <input
                className="hidden"
                type="checkbox"
                name=""
                id={option.Id}
                value={option.value}
                onChange={() => handleChange(option.Id)}
              />
              <span className="ml-1"> {option.Title}</span>
              <div
                className={cn(
                  'overflow-hidden aspect-square w-[1.2rem] absolute top-[50%] left-0 translate-x-[50%] -translate-y-[50%] border border-stroke-card rounded-sm flex justify-center items-center',
                  onBoardingValues?.platforms?.includes(option.Id) &&
                    'bg-[#32D291] border-[#32D291] border-2',
                )}
              >
                <CheckOutlined
                  className={cn(
                    'w-full invisible',
                    onBoardingValues?.platforms?.includes(option.Id) &&
                      'visible',
                  )}
                  height={15}
                  width={15}
                  color="white"
                />
              </div>
            </label>
          );
        })}
      </div>
      <Input
        ref={addPlatformRef}
        className=" w-[99%] ml-1 mb-1"
        placeholder="We'd love to know"
        type="text"
        name=""
        id=""
        onKeyDown={handleEnterKeyPress}
      />
    </div>
  );
};

export default Page5;
