/* eslint-disable consistent-return */
// import { cn } from '@/lib/utils';
// import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { memo, useEffect, useRef } from 'react';
// import { useInView } from 'react-intersection-observer';
// import { useLocation } from 'react-router-dom';
// import {
//   //   IProgressiveTranscription,
//   ISegments,
// } from '@/zustand/stores/videoStore';
import { toast } from '@/components/ui/use-toast';
import { TranscriptByParagraphs } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';
import VideoSingleTranscript from './VideoSingleTranscript';

interface SingleTranscriptProps {
  active: string | undefined;
  isTranscriptEditing: boolean;
  index: number;
  isTyping: boolean;
  setIsTyping: (isTyping: boolean) => void;
  paragraphsData: TranscriptByParagraphs;
  virtualizedIndex: number;
  isLastItem: boolean;
}

const VideoSingleTranscriptContainer = ({
  // data,
  active,
  isTranscriptEditing,
  index,
  isTyping,
  setIsTyping,
  paragraphsData,
  virtualizedIndex,
  isLastItem,
}: SingleTranscriptProps) => {
  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTranscriptEditing) {
        const isToolbarClick = !!(event.target as Element).closest(
          '[data-editing-toolbar="transcript"]',
        );

        const isVideoContainer = !!(event.target as Element).closest(
          '.video-container',
        );
        const isInactiveModal = !!(event.target as Element).closest(
          '.inactive-modal',
        );
        const isReprocessModal = !!(event.target as Element).closest(
          '.reprocess-modal',
        );
        const isTranscriptContainer = !!(event.target as Element).closest(
          '.transcript-container-editable',
        );

        if (isVideoContainer) return true;
        if (isToolbarClick) return true;
        if (isInactiveModal) return true;
        if (isReprocessModal) return true;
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
    <div ref={containerRef} className={cn('', hideTranslatedData && 'w-full')}>
      <VideoSingleTranscript
        active={active}
        paragraphsData={paragraphsData}
        setIsTyping={setIsTyping}
        segmentIndex={index}
        isTyping={isTyping}
        virtualizedIndex={virtualizedIndex}
      />

      {/* add an empty editable content at the last item to prevent the height recalculation */}
      {isLastItem && isTranscriptEditing && (
        <EditableContent
          id="editable-transcript-last-item-container"
          content=""
          onChange={() => {}}
          onBlur={() => {}}
          resetIndex={virtualizedIndex}
          isLastItem
        />
      )}
    </div>
  );
};

export default memo(VideoSingleTranscriptContainer);
