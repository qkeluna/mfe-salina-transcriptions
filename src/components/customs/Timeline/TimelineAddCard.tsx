/* eslint-disable import/no-cycle */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */

import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { timestampToWidth } from '@/lib/helpers/timestampToWidth';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { PlusCircle } from 'lucide-react';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useMutation } from 'react-query';
import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useVideo } from '@/hooks/useVideo';
// import { transcribeStore } from '@/zustand/stores/transcribeStore';
// import { transcriptionTabs } from '@/lib/constants';
import { useToast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import { useTranslateService } from '@/dataServices/salina/translateService';
import useTranslate from '@/hooks/useTranslate';
import { cn } from '@/lib/utils';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';

interface Props {
  transcript: ITranscriptTimestamps;
  zoomSize?: number;
  endTime: string;
  // handleAddTimestamp: (newTimestamps: ITranscriptTimestamps) => void;
  // excessTimestampWidth: number;
  indexBefore: ITranscriptTimestamps;
  // isLoading?: boolean;
  onChange: (duration: number) => void;
}
export const TimelineAddCard = ({
  indexBefore,
  transcript,
  zoomSize, // handleAddTimestamp,
  onChange,
  endTime,
}: Props) => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { search, state, pathname } = useLocation();
  const navigate = useNavigate();

  const processId = searchParams.get('processId');
  const translationServiceFromParams = searchParams.get('translationService');
  const translationLanguageFromParams = searchParams.get('translationLanguage');

  // const { setActiveTab } = transcribeStore();

  const { getVideoDetails } = useVideo();
  const { setIsVideoPlaying, isVideoPlaying } = videoPlayerStore([
    'setVideoPlayer',
    'setIsVideoPlaying',
    'isVideoPlaying',
  ]);
  const { timestamp_end, timestamp_start } = transcript;

  const { addSegment } = useUpdateTimestamp();
  const { addTranslatedSegment } = useTranslateService();
  const { showTranslatedTranscript } = useTranslate();
  // const { addTranslatedSegment } = updateSegmentServices();

  const { mutateAsync: mutateAddTimestamp, isLoading: isAddTimestampLoading } =
    useMutation(addSegment);

  // const {
  //   mutateAsync: mutateAddTranslatedSegment,
  //   isLoading: isLoadingAddTranslatedSegmentApi,
  // } = useMutation(addTranslatedSegment);

  const isInShareVideo = pathname === '/video/shared';

  // get the distance between 00:00:00 as left: 0 to timestamp start converted to number
  const cardAlignmentStart = timestampToWidth(
    '00:00:00.000',
    timestamp_start as string,
    zoomSize,
  );

  const cardAlignmentEnd = timestampToWidth(
    '00:00:00.000',
    timestamp_end as string,
    zoomSize,
  );

  const endTimeToWidth = timestampToWidth(
    '00:00:00.000',
    endTime as string,
    zoomSize,
  );

  const newTimestampEndToWidth = timestampToWidth(
    '00:00:00.000',
    timestamp_end,
    zoomSize,
  );

  // add card right alignment
  const right = endTimeToWidth - cardAlignmentEnd;

  const handleAddTimestamp = (newTimestamp: ITranscriptTimestamps) => {
    if (isVideoPlaying) {
      setIsVideoPlaying(false);
      // setVideoPlayer({
      //   ...videoPlayer,
      //   videoIsPlaying: false,
      // });
    }
    if (!isAddTimestampLoading && newTimestamp) {
      // setTimelineTimestamps(undefined);

      mutateAddTimestamp(
        {
          process_id: processId as string,
          timestamp_end:
            newTimestampEndToWidth === endTimeToWidth
              ? endTime
              : newTimestamp.timestamp_end,
          timestamp_start: newTimestamp.timestamp_start,
          segment_idx: newTimestamp.segment_idx!,
          timestamp_text: newTimestamp.timestamp_text,
        },
        {
          onSuccess: async () => {
            if (translationLanguageFromParams && translationServiceFromParams) {
              await addTranslatedSegment({
                process_id: processId!,
                segment_idx: newTimestamp.segment_idx!,
                timestamp_start: newTimestamp.timestamp_start,
                timestamp_end:
                  newTimestampEndToWidth === endTimeToWidth
                    ? endTime
                    : newTimestamp.timestamp_end,
                timestamp_text: newTimestamp.timestamp_text,
                language_code: translationLanguageFromParams!,
                translated_by: translationServiceFromParams!,
              });

              await showTranslatedTranscript({
                target_translation_iso_code: translationLanguageFromParams!,
              });
            }

            await getVideoDetails({ isChunking: true });
            // setActiveTab(transcriptionTabs.CLOSECAPTION);
            // await addTranslatedSegment({
            //   ...newTimestamp,
            //   translated_by: 'asd',
            // });

            navigate(`/transcription/closecaption${search}`, {
              state: { ...state },
            });
            // setVideoPlayer({
            //   ...videoPlayer,
            //   videoCurrentTime:
            //     timestampToSeconds(
            //       newTimestamp?.timestamp_start || '00:00:00.000',
            //     ) + 0.5,
            //   // videoIsPlaying: true,
            // });
            // playerRef.current?.seekTo(
            //   timestampToSeconds(
            //     newTimestamp?.timestamp_start || '00:00:00.000',
            //   ) + 0.1,
            // );

            setTimeout(() => {
              onChange(timestampToSeconds(newTimestamp.timestamp_start));
            }, 1000);
          },
          onError: (error: any) => {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: (error as any).response?.data.message as string,
            });
          },
        },
      );
    }
  };

  const handleAddTimestamps = () => {
    const addNewTimestamp: ITranscriptTimestamps = {
      timestamp_text: '',
      timestamp_start,
      timestamp_end,
      timestamp_cpm: 0,
      timestamp_cps: 0,
      timestamp_wpm: 0,
      timestamp_wps: 0,
      segment_idx: indexBefore ? indexBefore.segment_idx! + 1 : 0,
      proofread: false,
      timestamp_cpl: 0,
    };

    handleAddTimestamp(addNewTimestamp);
  };

  return (
    <div
      className={` absolute overflow-hidden rounded-xl `}
      style={{
        left: cardAlignmentStart + 7,
        right,
        width: cardAlignmentEnd - cardAlignmentStart,
      }}
      key={
        timestampToSeconds(timestamp_start!) +
        timestampToSeconds(timestamp_end!)
      }
    >
      {/* Transcript Card */}
      {isAddTimestampLoading ? (
        <div className="flex h-[38px] w-full items-center justify-center rounded-[4px] bg-[#d3d9e1] text-sm text-gray-700 outline outline-2 outline-transparent hover:cursor-pointer my-2">
          <AnimatedLoader className="text-text-paragraph" />
        </div>
      ) : (
        <div
          onClick={() => {
            if (!isAddTimestampLoading && !isInShareVideo) {
              handleAddTimestamps();
            }
          }}
          className={cn(
            'flex h-[38px] w-full items-center justify-center rounded-[4px] bg-[#717171]/20 text-sm text-gray-700 outline outline-2 outline-transparent hover:cursor-pointer my-2',
            (isAddTimestampLoading || isInShareVideo) &&
              'hover:cursor-not-allowed',
          )}
          title={isInShareVideo ? 'Sign in to add timestamp' : undefined}
        >
          <PlusCircle className=" text-white" />
        </div>
      )}
    </div>
  );
};
