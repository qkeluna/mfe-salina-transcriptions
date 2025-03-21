/* eslint-disable consistent-return */
// import { cn } from '@/lib/utils';
// import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { memo, useEffect, useRef } from 'react';
// import { useInView } from 'react-intersection-observer';
// import { useLocation } from 'react-router-dom';
import {
  //   IProgressiveTranscription,
  ISegments,
} from '@/zustand/stores/videoStore';
import { cn } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { toast } from '@/components/ui/use-toast';
import VideoSingleTranscript from './VideoSingleTranscript';

interface SingleTranscriptProps {
  data: {
    proofread: boolean;
    segment_idx: number;
    timestamp_cpl: number;
    timestamp_cpm: number;
    timestamp_cps: number;
    timestamp_end: string;
    timestamp_start: string;
    timestamp_text: string;
    transcription_segment: number;
    segments: ISegments[];
  };
  active: string | undefined;
  isTranscriptEditing: boolean;
  index: number;
  length: number;
}

const VideoSingleTranscriptContainer = ({
  data,
  active,
  isTranscriptEditing,
  index,
  length,
}: SingleTranscriptProps) => {
  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTranscriptEditing) {
        const isToolbarClick = !!(event.target as Element).closest(
          '[data-editing-toolbar="transcript"]',
        );

        if (isToolbarClick) return true;

        const isTranscriptContainer = !!(event.target as Element).closest(
          '.transcript-container-editable',
        );

        if (isTranscriptContainer) return true;

        event.preventDefault();
        event.stopPropagation();

        toast({
          title: 'Exit Edit Mode',
          description:
            'Save your changes or close without saving to exit edit mode.',
          variant: 'destructive',
          duration: 3000,
        });

        return false;
      }
      return true;
    };

    if (isTranscriptEditing && index === 0) {
      document.addEventListener('click', handleClickOutside, true);

      return () => {
        document.removeEventListener('click', handleClickOutside, true);
      };
    }
  }, [isTranscriptEditing, index]);

  return (
    <div
      ref={containerRef}
      className={cn(
        '',
        hideTranslatedData && 'w-[75%]',
        index === 0 &&
          isTranscriptEditing &&
          'border-t border-icon-main rounded-t-md',
        index === length - 1 &&
          isTranscriptEditing &&
          'border-b border-icon-main rounded-md',
        isTranscriptEditing &&
          'border-x border-icon-main bg-background-main z-[101] transcript-container-editable',
      )}
    >
      {/* // <div ref={divRef}> */}
      {/* {!isInView ? (
        <div
          className={cn(
            'pt-4 pb-4 flex items-start px-10 bg-blue-500/0 min-w-0 h-[300px]',
            selectedLanguageValue && 'w-[100%]',
            makewithairoute && 'px-0 pt-0',
          )}
        />
      ) : ( */}
      <VideoSingleTranscript
        data={data}
        active={active}
        //   setTranscription={setTranscription}
        // transcription={outletContext?.transcription}
      />
      {/* )} */}
    </div>
  );
};

export default memo(VideoSingleTranscriptContainer);
