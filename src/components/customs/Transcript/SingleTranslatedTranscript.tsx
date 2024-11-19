/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { textAreaValue, timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import useMoveTime from '@/hooks/useMoveTime';
import LearnComponentSkeleton from '../Skeletons/LearnComponentSkeleton';

interface SingleTranscriptTranslatedProps {
  data: {
    segment_idx: number;
    timestamp_end: string;
    timestamp_start: string;
    timestamp_text: string;
    transcription_segment: number;
  };
}

/**
 * Renders a translated transcript segment.
 * Displays the translated text and handles time navigation on click.
 *
 * @param {SingleTranscriptTranslatedProps} data - The transcript data including timestamps and segment index.
 */
const SingleTranslatedTranscript = ({
  data,
}: SingleTranscriptTranslatedProps) => {
  const { segment_idx, timestamp_text } = data;
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');

  const { showTranslatedData, isTranslatingTranscript } = useTranslatedStore([
    'showTranslatedData',
    'isTranslatingTranscript',
  ]);
  const { handleMoveTime } = useMoveTime();

  return (
    <div
      className={cn(
        'pt-8 flex px-5 items-start gap-1 bg-background-500 min-w-0',
        makewithairoute && 'bg-background-100 px-0 pt-0 pb-6',
      )}
    >
      {isTranslatingTranscript && (
        <div className=" h-full w-full overflow-hidden">
          <LearnComponentSkeleton
            skeletonNumber={7}
            parentClassName="p-0 flex flex-col gap-4"
            skeletonClassName="mt-0 w-full"
          />
        </div>
      )}
      {showTranslatedData
        .filter((item: any) => item.segment_idx === segment_idx)
        .map((translated: any) => {
          const encodedString =
            translated.timestamp_text.trim() || timestamp_text;
          const decodedString = textAreaValue(encodedString);

          return (
            <p
              key={`transciption-translated-key${translated.segment_idx}`}
              className="text-[0.938rem] leading-[1.75rem] w-full break-words bg-red-500/0 cursor-pointer"
              onClick={() => {
                handleMoveTime({
                  time: timestampToSeconds(data.timestamp_start),
                });
              }}
            >
              {decodedString}
            </p>
          );
        })}
    </div>
  );
};

export default SingleTranslatedTranscript;
