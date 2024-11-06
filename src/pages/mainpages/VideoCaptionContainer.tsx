import VideoCaption from '@/components/customs/CloseCaption/VideoCaption';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
// import { cn } from '@/lib/utils';
import { memo } from 'react';
// import { useInView } from 'react-intersection-observer';
// import { useLocation } from 'react-router-dom';

interface CaptionProps {
  mapedIdx: number;
  captionDetails: ITranscriptTimestamps;
  TranslatedSegmentId: string;
  active: boolean;
  segment_index: number;
}

const VideoCaptionContainer = ({
  captionDetails,
  active,
  segment_index,
  TranslatedSegmentId,
  mapedIdx,
}: CaptionProps) => {
  // const { pathname } = useLocation();
  // const makewithairoute = pathname.includes('makewithai');
  // const isInChapter = pathname.includes('chapter');

  // const { ref: divRef, inView: isInView } = useInView({
  //   threshold: 0.2,
  // });

  return (
    <div className="w-full">
      {/* // <div ref={divRef}> */}
      {/* {!isInView ? (
        <div
          className={cn(
            'bg-red-500/0 py-[8px] w-full relative min-w-0 px-10 min-h-[80px]',
            (makewithairoute || isInChapter) && 'px-6',
          )}
        />
      ) : ( */}
      <VideoCaption
        mapedIdx={mapedIdx}
        captionDetails={captionDetails}
        segment_index={segment_index}
        active={active}
        TranslatedSegmentId={TranslatedSegmentId}
        //   setTranscription={setTranscription}
        //   transcription={transcription}
      />
      {/* )} */}
    </div>
  );
};

export default memo(VideoCaptionContainer);
