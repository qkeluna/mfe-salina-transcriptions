import { Step } from 'react-joyride';

export interface JoyrideContextType {
  isTourOpen: boolean;
  setIsTourOpen: (isOpen: boolean) => void;
  tourSteps: Step[];
  setTourSteps: (steps: Step[]) => void;
  // setStepIndex: (index: number | ((prevIndex: number) => number)) => void;
}
