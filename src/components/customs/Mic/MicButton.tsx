/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-lonely-if */
/* eslint-disable no-else-return */
import { Icon } from '@iconify/react';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import BlinkingMic from './BlinkingMic';
import useAudioRecorder from '@/hooks/useAudioRecorder';
import { cn } from '@/lib/utils';

type MicButtonProps = {
  loaderClassName?: string;
  stopClassName?: string;
  playClassName?: string;
  height?: number;
  width?: number;
  isDisabled?: boolean | undefined;
  handleMessageComplete?: (message: string) => void;
  id?: string;
};

const MicButton = ({
  id,
  stopClassName,
  playClassName,
  height,
  width,
  isDisabled,
  loaderClassName,
  handleMessageComplete,
}: MicButtonProps) => {
  const { isAudioRecording, isSTTLoading, handleRecord, handleStopRecord } =
    useAudioRecorder({ onMessageComplete: handleMessageComplete });

  if (isSTTLoading) {
    return (
      <div
        id={id}
        className={cn(
          'pointer-events-none border-0 p-1 md:p-2 rounded-full transition duration-200',
          loaderClassName,
        )}
      >
        <AnimatedLoader
          className="!me-0 flex-shrink-0 text-text-paragraph"
          height={20}
          width={20}
        />
      </div>
    );
  } else {
    if (isAudioRecording) {
      return (
        <BlinkingMic
          className={cn('bg-red-500 rounded-full', stopClassName)}
          height={height}
          width={width}
          onClick={handleStopRecord}
        />
      );
    } else {
      return (
        <button
          className={playClassName}
          type="button"
          onClick={handleRecord}
          disabled={isDisabled}
        >
          <Icon
            icon="material-symbols:mic"
            className="text-text-paragraph"
            height={24}
            width={24}
          />
        </button>
      );
    }
  }
};

export default MicButton;
