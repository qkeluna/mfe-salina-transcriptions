/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { Input } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import useMoveTime from '@/hooks/useMoveTime';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

interface TimeStampsProps {
  start: string;
  end: string;
  prevEnd: string;
  nextStart: string;
  handleUpdateTimestamp?: (payload: any) => void;

  payload: {
    timestamp_end: string;
    timestamp_start: string;
    process_id: string;
    segment_id?: string;
  };
}

/**
 * Render timestamp controls for managing start and end times.
 * Accepts start and end timestamps, previous and next timestamps,
 * and a payload for updating timestamps.
 *
 * @param {string} start - The start timestamp.
 * @param {string} end - The end timestamp.
 * @param {string} prevEnd - The end timestamp of the previous segment.
 * @param {string} nextStart - The start timestamp of the next segment.
 * @param {Object} payload - The payload containing timestamp details.
 * @param {Function} [handleUpdateTimestamp] - Optional function to handle timestamp updates.
 */
const TimeStamps = ({
  start,
  end,
  prevEnd,
  nextStart,
  payload,
  handleUpdateTimestamp,
}: TimeStampsProps) => {
  const { videoPlayer, setIsVideoPlaying } = videoPlayerStore([
    'videoPlayer',
    'setIsVideoPlaying',
  ]);

  const { pathname } = useLocation();
  const { jumpTime } = useMoveTime();
  const isSharedVideo = pathname === '/transcriptions/shared';
  const { theme } = useTheme();

  const { isTranslatingTranscript } = useTranslatedStore([
    'isTranslatingTranscript',
  ]);

  const [isEditing, setIsEditing] = useState({
    position: '',
    edit: false,
    timestamp: '',
  });

  const editTimestamp = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    const regExp = /[a-zA-Z]/g;

    if (regExp.test(value)) return;
    setIsEditing((prev) => ({
      ...prev,
      timestamp: value,
    }));

    setIsVideoPlaying(false);
  };

  const checkTimestampValidity = () => {
    const regex = /^\d{2}:\d{2}:\d{2}\.\d{3}$/;
    if (!regex.test(isEditing.timestamp)) {
      toast({
        variant: 'destructive',
        title: 'Invalid timestamp format',
        description: 'Please enter a valid timestamp',
      });

      return false;
    }

    return true;
  };

  const handleSubmit = async ({
    placement,
  }: {
    placement: 'start' | 'end';
  }) => {
    setIsEditing({ position: '', edit: false, timestamp: '' });

    setIsVideoPlaying(false);

    const valid = checkTimestampValidity();

    if (!valid) return;
    // if (valid) return;
    const durationTime = videoPlayer.videoDuration;
    const currentStartSec = timestampToSeconds(start);
    const currentPrevSec = timestampToSeconds(end);
    const currentEditingSec = timestampToSeconds(isEditing.timestamp);
    const nextStartSec = nextStart
      ? timestampToSeconds(nextStart)
      : durationTime;

    const prevEndSec = prevEnd ? timestampToSeconds(prevEnd) : 0;

    if (placement === 'start') {
      if (
        currentEditingSec === currentStartSec ||
        currentEditingSec >= currentPrevSec ||
        currentEditingSec < prevEndSec
      ) {
        return;
      }

      if (handleUpdateTimestamp) {
        await handleUpdateTimestamp({
          ...payload,
          timestamp_start: isEditing.timestamp,
        });
      }
    }

    if (placement === 'end') {
      if (
        currentEditingSec === currentPrevSec ||
        currentEditingSec <= currentStartSec ||
        currentEditingSec > nextStartSec
      ) {
        return;
      }

      if (handleUpdateTimestamp) {
        await handleUpdateTimestamp({
          ...payload,
          timestamp_end: isEditing.timestamp,
        });
      }
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {(isEditing.position === 'end' || isEditing.position === '') && (
        <div
          onClick={() => {
            setIsEditing({ position: 'start', edit: true, timestamp: start });
            jumpTime({
              time: timestampToSeconds(start),
              pauseVideo: true,
            });
            setIsVideoPlaying(false);
          }}
          className={cn(
            'flex cursor-pointer items-center gap-2 rounded-[6px] bg-card-button p-[.25rem] text-xxs tabular-nums text-icon-main hover:outline hover:outline-[1px] hover:outline-stroke-card/50',
            (isSharedVideo || isTranslatingTranscript) && 'pointer-events-none',
          )}
        >
          <ArrowRight size={16} />
          <p className="text-[12px] font-[400]">{start}</p>
        </div>
      )}

      {isEditing.edit && isEditing.position === 'start' && (
        <Input
          id="timestamp-input-start"
          className={cn(
            'h-auto w-[8rem] bg-message-bar-main px-2 py-1 text-[12px] font-[400] tabular-nums focus:shadow-inputFieldFocused',
            theme !== 'light' && 'text-text-paragraph',
          )}
          value={isEditing.timestamp}
          onChange={editTimestamp}
          autoFocus
          onBlur={() => {
            handleSubmit({ placement: 'start' });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSubmit({ placement: 'start' });
            }
          }}
        />
      )}

      {(isEditing.position === 'start' || isEditing.position === '') && (
        <div
          onClick={() => {
            setIsEditing({ position: 'end', edit: true, timestamp: end });
            jumpTime({
              time: timestampToSeconds(end),
              pauseVideo: true,
            });
            setIsVideoPlaying(false);
          }}
          className={cn(
            'flex cursor-pointer items-center gap-2 rounded-[6px] bg-card-button p-[.25rem] text-xxs tabular-nums text-icon-main hover:outline hover:outline-[1px] hover:outline-stroke-card/80',
            (isSharedVideo || isTranslatingTranscript) && 'pointer-events-none',
          )}
        >
          <p className="text-[12px] font-[400]">{end}</p>
          <ArrowLeft size={16} />
        </div>
      )}

      {isEditing.edit && isEditing.position === 'end' && (
        <Input
          id="timestamp-input-end"
          className={cn(
            'h-auto w-[8rem] bg-message-bar-main px-2 py-1 text-[12px] font-[400] tabular-nums focus:shadow-inputFieldFocused',
            theme !== 'light' && 'text-text-paragraph',
          )}
          value={isEditing.timestamp}
          onChange={editTimestamp}
          autoFocus
          onBlur={() => {
            handleSubmit({ placement: 'end' });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSubmit({ placement: 'end' });
            }
          }}
        />
      )}
    </div>
  );
};

export default TimeStamps;
