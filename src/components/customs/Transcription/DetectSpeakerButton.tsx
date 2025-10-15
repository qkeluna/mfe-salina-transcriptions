import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useVideoStore } from '@/zustand/stores/videoStore';

import useMoveTime from '@/hooks/useMoveTime';
import { ScanFace } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const DetectSpeakerButton = () => {
  /**  ******************* HOOKS ******************* */

  const { setSpeakerModalOpen } = useTranslatedStore(['setSpeakerModalOpen']);

  const { isTranscriptEditing, closeCaptionDetails } = transcribeStore([
    'isTranscriptEditing',
    'closeCaptionDetails',
  ]);

  const { setInsideModal, videoJSPlayerRef, setPreviousVideoJSPlayerRef } =
    videoPlayerStore([
      'setInsideModal',
      'videoJSPlayerRef',
      'setPreviousVideoJSPlayerRef',
    ]);
  const { status } = useVideoStore(['status']);

  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId');

  const { videoControls } = useMoveTime();

  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  /**  ******************* HOOKS ******************* */

  /**  ******************* STATES ******************* */

  const [isDataLoadingComplete, setIsDataLoadingComplete] = useState(true);

  /**  ******************* STATES ******************* */

  /**  ******************* USE FFECTS ******************* */

  // Listen for the closecaption-data-complete event
  useEffect(() => {
    const handleCloseCaptionComplete = (event: CustomEvent) => {
      // Check if this is the correct process ID before enabling
      if (event.detail?.id === processIdFromParams) {
        setIsDataLoadingComplete(true);
      }
    };

    document.addEventListener(
      'closecaption-data-complete',
      handleCloseCaptionComplete as EventListener,
    );
    return () => {
      document.removeEventListener(
        'closecaption-data-complete',
        handleCloseCaptionComplete as EventListener,
      );
    };
  }, [processIdFromParams, closeCaptionDetails]);

  /**  ******************* USE EFFECTS ******************* */

  return (
    <TooltipWrapper content="Detect Speaker" side="bottom">
      <Button
        variant="secondary"
        onClick={() => {
          if (
            pathname.includes(MAIN_ROUTES.CHAPTER) ||
            pathname.includes(MAIN_ROUTES.MAKE_WITH_AI)
          ) {
            navigate(
              `${MAIN_ROUTES.VIDEO_UPLOAD}/${MAIN_ROUTES.VIDEO_CLOSEDCAPTION}${search}`,
            );
          }

          // Store the current player reference before opening modal
          setPreviousVideoJSPlayerRef(videoJSPlayerRef);

          videoControls({ play: false });

          setTimeout(() => {
            setSpeakerModalOpen(true);
            setInsideModal(true);
          }, 50);
        }}
        disabled={!isDataLoadingComplete || isTranscriptEditing}
        className={cn(
          'select-none rounded-md bg-[#343434] px-1 text-sm font-medium hover:bg-[#343434]/80 disabled:bg-[#343434] disabled:text-[#C4C4C4] disabled:opacity-75',
          status !== 'complete' && 'pointer-events-none opacity-75',
        )}
        icon={<ScanFace className="size-6" />}
      />
    </TooltipWrapper>
  );
};

export default DetectSpeakerButton;
