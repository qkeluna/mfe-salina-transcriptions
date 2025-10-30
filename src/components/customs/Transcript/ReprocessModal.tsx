/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import vadService from '@/dataServices/salina/new-workflow/vadService';
import useMissingTranscripts from '@/hooks/useMissingTranscripts';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useRefetchTranscriptById } from '@/hooks/useRefetchTranscriptById';
import useReprocessTranscript from '@/hooks/useReprocessTranscript';
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranscriptSentencesIDB,
} from '@/lib/helpers/localforagehelper';
import { decompressBase64 } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { ReprocessStatus } from '@/lib/typings/ICommon';
import { WebsocketTranscriptionResponse } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useEffect, useMemo, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import LanguageCombobox from '../LanguageCombobox/LanguageCombobox';
import { useWebSocket } from '../Wrappers/WebsocketProvider';

const ReprocessModal = ({
  open,
  onOpenChange,
  timestamp_start,
  timestamp_end,
  missing_transcript_duration,
  skipAdditionalPrompt,
  setOpenAdditionalPromptModal,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  timestamp_start: string;
  timestamp_end: string;
  missing_transcript_duration: number;
  skipAdditionalPrompt: boolean;
  setOpenAdditionalPromptModal: (open: boolean) => void;
}) => {
  const { socket } = useWebSocket();
  const { refetchAllDataTypes } = useRefetchTranscriptById();
  const { pathname } = useLocation();
  const { reprocessTranscript } = vadService();
  const {
    mutateAsync: reprocessTranscriptMutation,
    isLoading: isLoadingReprocessTranscript,
  } = useMutation(reprocessTranscript);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { updateReprocessStatus } = useReprocessTranscript();
  const { clearMissingTranscriptCheckStatus } = useMissingTranscripts();

  const {
    videoDetails,
    closeCaptionDetails,
    setCloseCaptionDetails,
    currentLanguageValue,
  } = transcribeStore([
    'videoDetails',
    'closeCaptionDetails',
    'setCloseCaptionDetails',
    'currentLanguageValue',
  ]);

  const { transcriptByParagraphs, setTranscriptByParagraphs } =
    transcriptionStore(['transcriptByParagraphs', 'setTranscriptByParagraphs']);

  const { sentencesDetails, setSentencesDetails } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  const [refetch, setRefetch] = useState(false);
  const [, setPendingTranscriptData] = useState<any>(null);

  // Determine current data type based on pathname
  const getCurrentDataType = () => {
    if (pathname.includes('/closecaption')) return 'closecaption';
    if (pathname.includes('/sentence')) return 'sentence';
    return 'transcript';
  };

  // Find missing transcript by exact timestamp and ID match
  const findMissingTranscriptByTimestamp = useMemo(() => {
    const currentDataType = getCurrentDataType();

    let sourceData: any[] = [];
    switch (currentDataType) {
      case 'closecaption':
        sourceData = closeCaptionDetails;
        break;
      case 'sentence':
        sourceData = sentencesDetails;
        break;
      default:
        sourceData = transcriptByParagraphs;
        break;
    }

    // Find exact matching missing transcript by timestamp
    const matchingTranscript = sourceData.find(
      (item) =>
        item.timestamp_start === timestamp_start &&
        item.timestamp_end === timestamp_end &&
        item.is_missing_transcript === true,
    );

    return matchingTranscript || null;
  }, [
    timestamp_start,
    timestamp_end,
    pathname,
    transcriptByParagraphs,
    closeCaptionDetails,
    sentencesDetails,
  ]);

  // Helper function to update status for all data types using same ID
  const updateStatusForAllDataTypes = (
    transcriptId: string,
    status: ReprocessStatus,
  ) => {
    updateReprocessStatus({
      dataID: transcriptId,
      status,
      type: 'paragraph',
    });

    updateReprocessStatus({
      dataID: transcriptId,
      status,
      type: 'segment',
    });

    updateReprocessStatus({
      dataID: transcriptId,
      status,
      type: 'sentence',
    });
  };

  // Clean up processed missing transcripts after refetch
  const cleanupProcessedMissingTranscripts = async () => {
    if (!videoDetails?._id) return;

    try {
      if (transcriptByParagraphs && transcriptByParagraphs.length > 0) {
        const filteredParagraphs = transcriptByParagraphs.filter(
          (item) => !item.is_missing_transcript,
        );

        setTranscriptByParagraphs(filteredParagraphs);
        await persistVideoTranscriptParagraphsIDB(
          videoDetails._id,
          true,
          0,
          filteredParagraphs,
        );
      }

      // Update close captions
      if (closeCaptionDetails && closeCaptionDetails.length > 0) {
        const filteredSegments = closeCaptionDetails.filter(
          (item) => !item.is_missing_transcript,
        );

        setCloseCaptionDetails(filteredSegments);
        await persistVideoTranscriptCloseCaptionIDB(
          videoDetails._id,
          true,
          0,
          filteredSegments,
        );
      }

      // Update sentences
      if (sentencesDetails && sentencesDetails.length > 0) {
        const filteredSentences = sentencesDetails.filter(
          (item) => !item.is_missing_transcript,
        );

        setSentencesDetails(filteredSentences);
        await persistVideoTranscriptSentencesIDB(
          videoDetails._id,
          true,
          0,
          filteredSentences,
        );
      }
    } catch (error) {
      // silent error handling
    }
  };

  // Simplified completion handler - refetch all data and cleanup processed missing transcripts
  const handleReprocessCompletion = async () => {
    try {
      // Clear missing transcript check status to prevent duplicates
      if (videoDetails?._id) {
        await clearMissingTranscriptCheckStatus(videoDetails._id);
        resetReactVirtualized();
      }

      await cleanupProcessedMissingTranscripts();

      // Trigger refetch events for all data types
      await refetchAllDataTypes({ dataType: 'all' });

      setPendingTranscriptData(null);
      setRefetch(false);
    } catch (error) {
      toast({
        title: toastLang.error,
        description: 'Failed to refresh transcript data',
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  // Post request to reprocess the transcript with the selected language
  const handleReprocess = async () => {
    if (!videoDetails || !currentLanguageValue) return;

    const targetTranscript = findMissingTranscriptByTimestamp;

    if (!targetTranscript) {
      toast({
        title: toastLang.error,
        description: 'Missing transcript not found',
        variant: 'destructive',
        duration: 3000,
      });
      return;
    }

    // Update status to 'processing' for all data types using same ID
    updateStatusForAllDataTypes(targetTranscript._id, 'processing');
    resetReactVirtualized();

    try {
      await reprocessTranscriptMutation({
        process_id: videoDetails?._id || '',
        timestamp_start: targetTranscript.timestamp_start,
        timestamp_end: targetTranscript.timestamp_end,
        url: videoDetails?.file_url?.converted,
        target_language_iso: currentLanguageValue,
        file_type: videoDetails?.file_type,
        diarized: true,
      });

      onOpenChange(false);
      setRefetch(true);

      socket.emit('join_room', videoDetails?._id);
    } catch (error: any) {
      // Update status to 'failed' for all data types using same ID
      updateStatusForAllDataTypes(targetTranscript._id, 'failed');

      toast({
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  // Websocket listener for transcript data from reprocessing
  useEffect(() => {
    if (!refetch) return () => {};

    type StatusResponse = { status: string; message: string };

    socket.on('transcription_transcript_response', (data: string) => {
      const parseData = JSON.parse(data) as string;
      let decompressedData: unknown;

      try {
        if (typeof parseData === 'string') {
          decompressedData = decompressBase64(parseData);
        }
      } catch (err) {
        toast({
          title: toastLang.error,
          description: 'Failed to decompress data',
          variant: 'destructive',
          duration: 3000,
        });
        return;
      }

      if (typeof decompressedData === 'object' && decompressedData != null) {
        const statusData = decompressedData as StatusResponse;
        if (statusData.status === 'no_speech') {
          return;
        }
      }

      if (Array.isArray(decompressedData)) {
        // Store the received data for completion handling
        const transcriptionData =
          decompressedData as WebsocketTranscriptionResponse[];
        setPendingTranscriptData(transcriptionData[0] as any);
      }
    });

    // Handle completion status
    socket.on('transcription_response', async (data: string) => {
      try {
        const statusData = JSON.parse(data) as { status: string };
        const targetTranscript = findMissingTranscriptByTimestamp;

        if (statusData.status === 'done') {
          await handleReprocessCompletion();
        } else if (statusData.status === 'error') {
          if (targetTranscript) {
            updateStatusForAllDataTypes(targetTranscript._id, 'failed');
          }

          setPendingTranscriptData(null);
          setRefetch(false);
        }
      } catch (err) {
        toast({
          title: toastLang.error,
          description: 'Failed to parse transcription response',
          variant: 'destructive',
          duration: 3000,
        });
      }
    });

    return () => {
      socket.off('transcription_transcript_response');
      socket.off('transcription_response');
    };
  }, [refetch, findMissingTranscriptByTimestamp, videoDetails?._id]);

  return (
    <Dialog
      open={open}
      onOpenChange={(openModal) => {
        onOpenChange(openModal);
      }}
    >
      <DialogContent className="reprocess-modal flex max-h-[90vh] max-w-lg flex-col gap-6 bg-background-main p-8">
        <div className="flex w-full flex-col text-center text-text-paragraph">
          <h2 className="text-2xl font-semibold leading-[1.4]">
            Reprocess Missing Transcription
          </h2>
          <p className="text-balance text-sm text-placeholder-dark">
            Select the language used in this audio segment to improve
            transcription accuracy.
          </p>
        </div>

        <LanguageCombobox
          missingGapDetails={{
            timestamp_start,
            timestamp_end,
            missing_transcript_duration,
          }}
        />

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            className="rounded-md border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
            disabled={isLoadingReprocessTranscript}
            onClick={() => {
              onOpenChange(false);

              if (!skipAdditionalPrompt) {
                setOpenAdditionalPromptModal(true);
              }
            }}
          >
            Cancel
          </Button>
          <Button
            variant="default"
            className="rounded-md border-none"
            disabled={isLoadingReprocessTranscript}
            loading={isLoadingReprocessTranscript}
            icon={<Icon.Reload className="size-4" />}
            onClick={handleReprocess}
          >
            Reprocess
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReprocessModal;
