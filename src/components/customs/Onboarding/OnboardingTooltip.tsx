/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from '@/components/ui';
import { updateUserDetailService } from '@/dataServices/auth/updateUserDetails';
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
}) => {
  const { setLanguageDropdownOpen, setStepIndex } = useOnboardingStore();
  const { onClick, ...rest } = primaryProps;
  return (
    <div
      {...tooltipProps}
      className="bg-[#FFFFFF] text-#01010B p-4 rounded-lg shadow-lg w-[400px]"
    >
      <h2 className="mb-1 text-base font-semibold">{step.content}</h2>
      <h3 className="text-md text-#01010B mb-4">Select your language</h3>
      <div className="flex justify-end space-x-2">
        <Button
          onClick={() => {
            setStepIndex(0);
          }}
          // {...rest}
          className="text-black text-md"
          variant="ghost"
        >
          Skip
        </Button>
        <div
          onClick={() => {
            setLanguageDropdownOpen(true);
            setStepIndex(1);
          }}
        >
          <Button
            // {...primaryProps}
            variant="ghost"
            className="text-black text-md"
          >
            Yes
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
  const { updateUserDetails } = updateUserDetailService();
  const { mutateAsync: userDetailsMutation } = useMutation(updateUserDetails);
  return (
    <div {...tooltipProps} className="bg-white rounded-lg shadow-lg w-[490px]">
      <img
        src={step.data.image}
        alt={step.content as string}
        className="w-full rounded-t-lg"
      />
      <div className="px-10 py-6 space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold">{step.title}</h2>
          <p className="text-[#3F3F3E]">{step.content}</p>
        </div>
        <div>
          {Array.isArray(step.data.content) && (
            <ol className="list-decimal list-inside">
              {(step.data.content as ContentItem[]).map((item, _) => (
                <li key={item.title} className="mb-4">
                  <span className="font-semibold">{item.title}</span>
                  <p className="mt-1 ml-5 text-[#3F3F3E]">{item.description}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="flex w-full gap-2">
          {isLastStep ? (
            <>
              <Button
                onClick={() => {
                  setStepIndex(-2);
                  setActiveNavLink('transcription');
                }}
                variant="outline"
              >
                Start over
              </Button>
              <div
                className="w-full"
                onClick={() => {
                  // userDetailsMutation({ salina_walkthrough: true });
                  sessionStorage.setItem('salina_walkthrough', 'true');
                }}
              >
                <Button {...closeProps} variant="default" className="w-full">
                  End
                </Button>
              </div>
            </>
          ) : (
            <>
              <div
                onClick={() => {
                  userDetailsMutation({ salina_walkthrough: true });
                }}
              >
                <Button {...skipProps} variant="outline">
                  Skip
                </Button>
              </div>

              <Button {...primaryProps} variant="default" className="w-full">
                Next
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
