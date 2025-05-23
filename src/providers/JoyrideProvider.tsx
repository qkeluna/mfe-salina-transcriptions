import { defaultTourSteps } from '@/lib/static/Onboarding/tourSteps';
import { JoyrideContextType } from '@/lib/typings/IOnboarding';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import React, {
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useState,
} from 'react';
import Joyride, { CallBackProps, Step } from 'react-joyride';

const JoyrideContext = createContext<JoyrideContextType | undefined>(undefined);

export const JoyrideProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [tourSteps, setTourSteps] = useState<Step[]>(defaultTourSteps);
  const { stepIndex, setStepIndex, setTranscriptTypeDropdownOpen } =
    useOnboardingStore();

  const contextValue = useMemo(
    () => ({
      isTourOpen,
      setIsTourOpen,
      tourSteps,
      setTourSteps,
    }),
    [isTourOpen, tourSteps],
  );

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { action, type, step, index } = data;

    if (action === 'close' || type === 'tour:end') {
      setIsTourOpen(false);
    }

    if (index === 1 && type === 'step:after') {
      setTranscriptTypeDropdownOpen(true);

      // Wait for the dropdown to be visible before checking for transcription element
      setTimeout(() => {
        const transcriptionEl = document.querySelector('#transcription-view');

        if (transcriptionEl) {
          setStepIndex(2);
        } else {
          console.warn('Transcription element not found');
        }
      }, 300);
    }

    if (index === 3 && type === 'step:after') {
      setTranscriptTypeDropdownOpen(true);

      setTimeout(() => {
        const closedCaptionEl = document.querySelector('#closecaption-view');

        if (closedCaptionEl) {
          setStepIndex(4);
        } else {
          console.warn('Closed Caption element not found');
        }
      }, 300);
    }

    if (index === 5 && type === 'step:after') {
      setTranscriptTypeDropdownOpen(true);

      setTimeout(() => {
        const sentenceViewEl = document.querySelector('#sentence-view');

        if (sentenceViewEl) {
          setStepIndex(6);
        } else {
          console.warn('Sentence View element not found');
        }
      }, 300);
    }

    if (type === 'step:after' && step.content !== '') {
      setStepIndex((prevIndex) => prevIndex + 1);
    }
  };

  return (
    <JoyrideContext.Provider value={contextValue}>
      <Joyride
        steps={tourSteps}
        run={isTourOpen}
        continuous
        stepIndex={stepIndex}
        callback={handleJoyrideCallback}
        disableOverlayClose
        disableCloseOnEsc
      />
      {children}
    </JoyrideContext.Provider>
  );
};

export const useJoyride = () => {
  const context = useContext(JoyrideContext);
  if (context === undefined) {
    throw new Error('useJoyride must be used within a JoyrideProvider');
  }
  return context;
};
