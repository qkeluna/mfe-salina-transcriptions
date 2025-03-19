// import { cn } from '@/lib/utils';
// import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { memo } from 'react';
// import { useInView } from 'react-intersection-observer';
// import { useLocation } from 'react-router-dom';
import {
  //   IProgressiveTranscription,
  ISegments,
} from '@/zustand/stores/videoStore';
import { cn } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import VideoSingleTranscript from './VideoSingleTranscript';
import { TranscriptByParagraphs } from '@/lib/typings/salinaV2/ISalinaTranscribe';

interface SingleTranscriptProps {
  // data: {
  //   proofread: boolean;
  //   segment_idx: number;
  //   timestamp_cpl: number;
  //   timestamp_cpm: number;
  //   timestamp_cps: number;
  //   timestamp_end: string;
  //   timestamp_start: string;
  //   timestamp_text: string;
  //   transcription_segment: number;
  //   segments: ISegments[];
  // };
  active: string | undefined;

  paragraphsData: TranscriptByParagraphs;
}

const VideoSingleTranscriptContainer = ({
  // data,
  active,
  paragraphsData,
}: SingleTranscriptProps) => {
  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);

  return (
    <div className={cn(hideTranslatedData && 'w-[75%]')}>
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
        // data={data}
        active={active}
        paragraphsData={paragraphsData}
        //   setTranscription={setTranscription}
        // transcription={outletContext?.transcription}
      />
      {/* )} */}
    </div>
  );
};

export default memo(VideoSingleTranscriptContainer);
