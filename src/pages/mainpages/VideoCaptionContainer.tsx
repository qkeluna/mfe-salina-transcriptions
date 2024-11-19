import VideoCaption from '@/components/customs/CloseCaption/VideoCaption';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { memo } from 'react';

interface CaptionProps {
  mapedIdx: number;
  captionDetails: ITranscriptTimestamps;
  TranslatedSegmentId: string;
  active: boolean;
  segment_index: number;
}

/**
 * Wraps the VideoCaption component to provide necessary props and optimize rendering using React.memo.
 */
const VideoCaptionContainer = ({
  captionDetails,
  active,
  segment_index,
  TranslatedSegmentId,
  mapedIdx,
}: CaptionProps) => {
  return (
    <div className="w-full">
      <VideoCaption
        mapedIdx={mapedIdx}
        captionDetails={captionDetails}
        segment_index={segment_index}
        active={active}
        TranslatedSegmentId={TranslatedSegmentId}
      />
    </div>
  );
};

export default memo(VideoCaptionContainer);
