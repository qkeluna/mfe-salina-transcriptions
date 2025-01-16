/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
// import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import { textAreaValue, timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface SingleTranscriptTranslatedProps {
  data: {
    segment_idx: number;
    timestamp_end: string;
    timestamp_start: string;
    timestamp_text: string;
    transcription_segment: number;
  };
  translatedData: any[];
}

/**
 * Render a single translated transcript segment.
 * @param {SingleTranscriptTranslatedProps} data - The data for the transcript segment.
 */
const VideoSingleTranslatedTranscript = ({
  data,
  translatedData,
}: SingleTranscriptTranslatedProps) => {
  const { timestamp_text, timestamp_start } = data;
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInChapter = pathname.includes('chapter');

  const {
    scanTextForHighlights,
    renderHighlightedText,
    isActiveSearch,
    searchQuery,
  } = useHighlightSearch('translated');

  const { handleMoveTime } = useMoveTime();

  const encodedString = timestamp_text.trim();

  const decodedString = textAreaValue(encodedString);

  useEffect(() => {
    if (translatedData?.length) {
      scanTextForHighlights(translatedData, searchQuery, 'segment_idx');
    }
  }, [translatedData, searchQuery]);

  return (
    <div
      className={cn(
        'pt-4 flex px-5 items-start gap-1 bg-background-translated min-w-0',
        makewithairoute && 'bg-input-and-foreground-main px-0 pt-0 pb-6',
        isInChapter && 'bg-input-and-foreground-main pt-6',
      )}
    >
      <p
        className="text-[0.938rem] leading-[1.75rem] w-full break-words bg-red-500/0 cursor-pointer text-text-paragraph"
        onClick={() => {
          handleMoveTime({ time: timestampToSeconds(timestamp_start) });
        }}
      >
        {searchQuery && isActiveSearch
          ? renderHighlightedText(decodedString, data.segment_idx)
          : decodedString}
        {/* {decodedString} */}
      </p>
    </div>
  );
};

export default VideoSingleTranslatedTranscript;
