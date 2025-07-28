import { Button } from '@/components/ui';
import {
  transcribeStore,
  useTranslatedStore,
  videoPlayerStore,
} from '@/zustand/stores';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const DetectSpeakerButton = () => {
  /**  ******************* HOOKS ******************* */

  const { setSpeakerModalOpen } = useTranslatedStore(['setSpeakerModalOpen']);

  const { isTranscriptEditing, closeCaptionDetails } = transcribeStore([
    'isTranscriptEditing',
    'closeCaptionDetails',
  ]);

  const { setInsideModal } = videoPlayerStore(['setInsideModal']);

  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId');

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
    <Button
      variant="secondary"
      onClick={() => {
        setSpeakerModalOpen(true);
        setInsideModal(true);
      }}
      disabled={!isDataLoadingComplete || isTranscriptEditing}
      className="font-medium text-sm r-0 select-none bg-[#343434] hover:bg-[#343434]/80"
    >
      Detect Speaker
    </Button>
  );
};

export default DetectSpeakerButton;
