/* eslint-disable consistent-return */
import Icon from '@/assets/icons/Icon';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/transcriptStore';
import { useEffect } from 'react';
import { ActivityFileCardLoadingLogo } from './ActivityUploadLoadingLogo';

type Props = {
  status?: string;
  progress?: number;
  duration?: number;
  headerTitle?: string;
};

const ActivityCardProgress = ({
  status,
  progress,
  duration,
  headerTitle,
}: Props) => {
  const {
    isTimerRunning,
    setIsTimerRunning,
    timerStartTime,
    setTimerStartTime,
    elapsedTime,
    setElapsedTime,
  } = useChatStore([
    'isTimerRunning',
    'setIsTimerRunning',
    'timerStartTime',
    'setTimerStartTime',
    'elapsedTime',
    'setElapsedTime',
  ]);

  // Simplified: Use provided props or defaults - no store fallbacks
  const finalProgress = progress ?? 0;
  const finalDuration = duration ?? 0;

  // Timer effect - starts automatically when component mounts
  useEffect(() => {
    if (!isTimerRunning && finalProgress < 100) {
      // Start timer when component mounts and progress is not complete
      setIsTimerRunning(true);
      setTimerStartTime(Date.now());
    }

    if (finalProgress >= 100) {
      // Stop timer when progress is complete
      setIsTimerRunning(false);
    }
  }, [finalProgress, isTimerRunning, setIsTimerRunning, setTimerStartTime]);

  // Interval effect for updating elapsed time
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isTimerRunning && timerStartTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const elapsed = now - timerStartTime;
        setElapsedTime(elapsed);
      }, 10); // Update every 10ms for smooth millisecond display
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isTimerRunning, timerStartTime, setElapsedTime]);

  // Format elapsed time to show seconds and milliseconds
  const formatElapsedTime = (elapsed: number): string => {
    const seconds = Math.floor(elapsed / 1000);
    const milliseconds = Math.floor((elapsed % 1000) / 10); // Show centiseconds (2 digits)
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}s`;
  };

  return (
    <div className="flex w-full flex-col gap-2 pl-4 pr-2">
      <div className="flex flex-row justify-between gap-2">
        <div className="mb-2 flex min-w-0 flex-1 flex-col justify-end gap-1">
          <p className="truncate text-[16px] font-semibold text-text-paragraph">
            {headerTitle || 'Processing'}
          </p>
          {status && (
            <p className="text-[14px] leading-relaxed text-text-paragraph/70">
              {status}
            </p>
          )}
        </div>
        <ActivityFileCardLoadingLogo />
      </div>
      <Progress value={finalProgress} indicatorColor="bg-icon-main" />
      <div className="flex items-center justify-between">
        <p
          className={cn(
            'flex items-center justify-center gap-1',
            // finalDuration && 'hidden',
          )}
        >
          <Icon.ClockOutlined
            width={12}
            height={13}
            className="text-[#71717A]"
          />
          <span className="text-xxs text-[#71717A]">
            {isTimerRunning || elapsedTime > 0
              ? formatElapsedTime(elapsedTime)
              : `${finalDuration}s`}
          </span>
        </p>
        <p className="w-full self-end text-right text-xs font-medium text-placeholder-dark">
          {finalProgress} %
        </p>
      </div>
    </div>
  );
};

export default ActivityCardProgress;
