/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-cycle */
/* eslint-disable react/no-array-index-key */
import { ONBOARDING } from '@/lib/lang/onboardingLang';
import { cn } from '@/lib/utils';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { Input } from '@/components/ui';
import { useState } from 'react';
import Notepad from '@/assets/icons/Notepad';

const Page3 = () => {
  const interests = ONBOARDING.ThirdPage.Options;
  const [inputValue, setInputValue] = useState('');

  const { onBoardingValues, setOnboardingValues } = useOnboardingStore();

  const selectInterest = (id: string) => {
    const selectedInterest = onBoardingValues.interests;

    if (!selectedInterest?.includes(id)) {
      setOnboardingValues({ interests: [...selectedInterest!, id] });
      return;
    }

    setOnboardingValues({
      interests: selectedInterest?.filter((interest) => interest !== id),
    });
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && inputValue.trim() !== '') {
      const newInterestId = `custom-${Date.now()}`; // Generate a unique ID for the custom interest
      setOnboardingValues({
        interests: [...onBoardingValues.interests!, newInterestId],
      });
      ONBOARDING.ThirdPage.Options.push({
        Id: inputValue.toLocaleLowerCase(),
        Title: inputValue,
        checked: true,
        Icon: <Notepad className="size-4" />,
      }); // Assuming "Icon" can be null for custom inputs
      setInputValue('');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-bold text-center mt-2 text-2xl">
        {ONBOARDING.ThirdPage.Heading}
      </h1>
      <p className="text-center font-medium px-10">
        {ONBOARDING.ThirdPage.SubHeading}
      </p>

      <div className="pb-24">
        {/* <p className="font-semibold">{ONBOARDING.ThirdPage.BodyText}</p> */}

        <div className="flex flex-wrap gap-4">
          {interests.map((option, idx) => {
            return (
              <label
                onClick={() => {
                  selectInterest(option.Id);
                }}
                key={`Interest-${option.Id}-${idx}`}
                className={cn(
                  'flex items-center gap-2 border border-stroke-card w-max py-2 px-4 rounded-full whitespace-nowrap cursor-pointer ',
                  onBoardingValues.interests &&
                    onBoardingValues.interests.length > 0 &&
                    onBoardingValues.interests.includes(option.Id) &&
                    'bg-primary-500 border-transparent text-white',
                )}
                htmlFor={option.Id}
              >
                {option.Icon}
                {/* <img src={option.Icon} alt={`${option.Title}-Icon`} /> */}
                {option.Title}
              </label>
            );
          })}
        </div>
        <Input
          className="ml-1 w-[99%] relative mt-4"
          placeholder="We'd love to know"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          type="text"
          id="inputWorkElement"
          onKeyDown={handleKeyPress}
        />
      </div>
    </div>
  );
};

export default Page3;
