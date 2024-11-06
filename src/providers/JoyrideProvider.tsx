import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useMemo,
} from 'react';
import Joyride, { CallBackProps, Step } from 'react-joyride';
import { defaultTourSteps } from '@/lib/static/Onboarding/tourSteps';
import { JoyrideContextType } from '@/lib/typings/IOnboarding';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';

const JoyrideContext = createContext<JoyrideContextType | undefined>(undefined);

export const JoyrideProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [tourSteps, setTourSteps] = useState<Step[]>(defaultTourSteps);
  const { stepIndex, setStepIndex } = useOnboardingStore();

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
    const { action, type, step } = data;

    if (action === 'close' || type === 'tour:end') {
      setIsTourOpen(false);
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
