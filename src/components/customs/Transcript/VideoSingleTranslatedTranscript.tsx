/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
// import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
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
  const { theme } = useTheme();

  const { scanTextForHighlights, renderHighlightedText, searchQuery } =
    useHighlightSearch('translated');

  const { handleMoveTime } = useMoveTime();

  const encodedString = timestamp_text.trim();

  const decodedString = textAreaValue(encodedString);

  useEffect(() => {
    if (translatedData?.length) {
      scanTextForHighlights(translatedData, searchQuery, 'segment_idx');
    }
  }, [translatedData, searchQuery]);

  return (
    <div className="pt-4 px-5 pb-3 bg-background-translated min-w-0 flex flex-col">
      <div
        className={cn(
          'flex items-start gap-1 ',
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
          {searchQuery
            ? renderHighlightedText(decodedString, data.segment_idx)
            : decodedString}
        </p>
      </div>

      <div className={cn('flex justify-end items-center mt-auto', 'hidden')}>
        <Button
          className="hover:bg-transparent hover:text-text-paragraph text-text-paragraph"
          size="icon"
          variant="ghost"
          icon={<Icon.Reload className="w-4" />}
          onClick={() => {
            console.log('reprocess single translated');
          }}
        />
        <p
          className={cn(
            'text-[0.75rem] text-black',
            theme !== 'light' && 'text-[#C4C4C4]',
          )}
        >
          10wc
        </p>
      </div>
    </div>
  );
};

export default VideoSingleTranslatedTranscript;
