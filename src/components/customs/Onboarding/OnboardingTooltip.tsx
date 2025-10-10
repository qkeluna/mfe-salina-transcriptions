/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { updateUserDetailService } from '@/dataServices/auth/updateUserDetails';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import React from 'react';
import { TooltipRenderProps } from 'react-joyride';
import { useMutation } from 'react-query';

interface ContentItem {
  title: string;
  description: string;
}

export const TranslateStep: React.FC<TooltipRenderProps> = ({
  step,
  primaryProps,
  tooltipProps,
  index,
}) => {
  const {
    setLanguageDropdownOpen,
    setStepIndex,
    setActiveNavLink,
    setIsTourOpen,
  } = useOnboardingStore();
  const { user, setUser } = useAuthStore();
  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: userDetailsMutation } = useMutation(updateUserDetails);
  const { onClick, ...rest } = primaryProps;

  const handleSkipClick = () => {
    if (index === 0) {
      setStepIndex(1);
    } else {
      userDetailsMutation({ salina_walkthrough: true });

      const updatedUser = { ...user, salina_walkthrough: true };
      setUser(updatedUser);
      setIsTourOpen(false);

      // Store onboarding state in localStorage
      localStorage.setItem('onboarding_completed', 'true');

      // Remove onboarding from URL
      const url = new URL(window.location.href);
      url.searchParams.delete('onboarding');
      window.history.replaceState({}, '', url);
    }
  };

  const handleYesClick = () => {
    if (index === 0) {
      setLanguageDropdownOpen(true);
    } else if (index === 2) {
      const transcriptionEl = document.querySelector(
        '#transcription-view',
      ) as HTMLElement;
      if (transcriptionEl) {
        transcriptionEl.click();
        setStepIndex(3);
      }
    } else if (index === 8) {
      setActiveNavLink('chapter');
    } else if (index === 10) {
      setActiveNavLink('makewithsalina');
    }
  };

  return (
    <div
      {...tooltipProps}
      className={cn(
        'relative w-[350px] translate-x-[-30%] translate-y-[130%] rounded-lg bg-card-button p-4 text-text-paragraph shadow-lg',
        (step.title === 'Closed Captions' || step.title === 'Sentences') &&
          'translate-x-[0%] translate-y-[0%]',
        step.content === 'Chapters' && 'translate-x-[-38%]',
        step.content === 'Make With Salina' && 'translate-x-[-28%]',
      )}
      style={{ zIndex: 9999999 }}
    >
      {/* Custom tooltip arrow to replace Joyride's default arrow */}
      {/* the default .__floater__arrow is hidden in index.css to prevent conflicts */}
      {/* currently supports 'top' and 'right' placements. add more conditions as needed for other positions */}
      <span
        className={cn(
          'absolute',
          // modify the position here if needed
          step.placement === 'right'
            ? 'left-0 top-1/2 -translate-x-full -translate-y-1/2'
            : '-top-2 left-[45%] -translate-x-1/2',
        )}
      >
        <svg
          width={step.placement === 'right' ? '8' : '48'} // modify the width here if needed
          height={step.placement === 'right' ? '16' : '20'} // modify the height here if needed
        >
          <polygon
            // make sure to update the points here according to the width and height
            points={
              step.placement === 'right' ? '8,0 0,8 8,16' : '48,20 24,0 0,20'
            }
            fill="rgb(var(--color-card-button))"
          />
        </svg>
      </span>

      <h2 className="text-base font-medium">{step.content || step.title}</h2>
      <h2 className="text-base font-normal">{step.data.subContent}</h2>
      <div
        className={cn(
          'mt-1 flex justify-end space-x-2',
          (step.title === 'Closed Captions' || step.title === 'Sentences') &&
            'hidden',
        )}
      >
        <Button
          onClick={handleSkipClick}
          {...rest}
          title=""
          variant="ghost"
          className="h-fit border-none p-1 text-text-paragraph hover:bg-hover-onboarding-tooltip hover:text-text-paragraph focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-transparent"
        >
          Skip
        </Button>
        <div onClick={handleYesClick}>
          <Button
            {...primaryProps}
            title=""
            variant="ghost"
            className="h-fit border-none p-1 text-text-paragraph hover:bg-hover-onboarding-tooltip hover:text-text-paragraph"
          >
            {index === 0 ? 'Yes' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export const GenericStep: React.FC<TooltipRenderProps> = ({
  step,
  skipProps,
  primaryProps,
  tooltipProps,
  isLastStep,
  closeProps,
}) => {
  const { setStepIndex, setActiveNavLink } = useOnboardingStore();
  const { user, setUser } = useAuthStore();
  const { theme } = useTheme();
  // const { updateUserDetails } = updateUserDetailService();
  // const { mutateAsync: userDetailsMutation } = useMutation(updateUserDetails);
  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: userDetailsMutation } = useMutation(updateUserDetails);

  const removeOnboardingFromUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('onboarding');
    window.history.replaceState({}, '', url);
  };

  const handleEndClick = () => {
    removeOnboardingFromUrl();

    userDetailsMutation({ salina_walkthrough: true });

    const updatedUser = { ...user, salina_walkthrough: true };
    setUser(updatedUser);
  };

  return (
    <div
      {...tooltipProps}
      className="relative w-[490px] rounded-lg bg-card-button shadow-lg"
    >
      {step.placement !== 'center' && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2">
          <svg
            width="16"
            height="8"
            viewBox="0 0 16 8"
            className="text-background-main"
          >
            <polygon
              points="8,0 16,8 0,8"
              fill="rgb(var(--color-background-main))"
            />
          </svg>
        </div>
      )}

      <img
        src={step.data.image}
        alt={step.content as string}
        className="w-full rounded-t-lg"
      />
      <div className="space-y-6 px-10 py-6 text-text-paragraph">
        <div className="text-center">
          <h2 className="text-xl font-bold">{step.title}</h2>
          <p
            className={cn(
              'text-[#3F3F3E]',
              theme === 'dark' && 'text-text-paragraph/80',
            )}
          >
            {step.content}
          </p>
        </div>
        <div>
          {Array.isArray(step.data.content) && (
            <ol className="list-inside list-decimal">
              {(step.data.content as ContentItem[]).map((item, _) => (
                <li key={item.title} className="mb-4">
                  <span className="font-semibold">{item.title}</span>
                  <p
                    className={cn(
                      'ml-5 mt-1 text-[#3F3F3E]',
                      theme === 'dark' && 'text-text-paragraph/80',
                    )}
                  >
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="flex w-full gap-2">
          {isLastStep ? (
            <>
              <Button
                title=""
                onClick={() => {
                  setStepIndex(1);
                  setActiveNavLink('transcription');
                }}
                variant="outline"
                className="border-none hover:bg-hover-onboarding-tooltip hover:text-text-paragraph"
              >
                Start over
              </Button>
              <div className="w-full" onClick={handleEndClick}>
                <Button
                  {...closeProps}
                  title=""
                  variant="default"
                  className="w-full"
                >
                  End
                </Button>
              </div>
            </>
          ) : (
            <>
              <div onClick={handleEndClick}>
                <Button
                  {...skipProps}
                  title=""
                  variant="outline"
                  className="border-none hover:bg-hover-onboarding-tooltip hover:text-text-paragraph"
                >
                  Skip
                </Button>
              </div>

              <Button
                {...primaryProps}
                title=""
                variant="default"
                className="w-full"
              >
                Next
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
