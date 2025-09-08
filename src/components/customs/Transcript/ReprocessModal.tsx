/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Combobox, ComboboxOption } from '@/components/ui/combobox';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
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
import { allLanguage } from '@/lib/static/languages/Languages';
import { ReprocessStatus } from '@/lib/typings/ICommon';
import { LanguageProps } from '@/lib/typings/ISelectedLanguage';
import { WebsocketTranscriptionResponse } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { transcribeStore } from '@/zustand/stores';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useEffect, useMemo, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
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
  const { reprocessTranscript } = syncTranscript();
  const {
    mutateAsync: reprocessTranscriptMutation,
    isLoading: isLoadingReprocessTranscript,
  } = useMutation(reprocessTranscript);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { updateReprocessStatus } = useReprocessTranscript();
  const { clearMissingTranscriptCheckStatus } = useMissingTranscripts();

  const {
    videoDetails,
    setReprocessLanguage,
    reprocessLanguage,
    closeCaptionDetails,
    setCloseCaptionDetails,
  } = transcribeStore([
    'videoDetails',
    'setReprocessLanguage',
    'reprocessLanguage',
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

  const { transcriptByParagraphs, setTranscriptByParagraphs } =
    transcriptionStore(['transcriptByParagraphs', 'setTranscriptByParagraphs']);

  const { sentencesDetails, setSentencesDetails } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [refetch, setRefetch] = useState(false);
  const [, setPendingTranscriptData] = useState<any>(null);

  const languageOptions: ComboboxOption[] = useMemo(() => {
    return allLanguage
      .map((lang) => ({
        label: lang.label,
        value: lang.value,
        disabled: false,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, []);

  // Find current language value based on label
  const currentLanguageValue = useMemo(() => {
    const currentLang =
      reprocessLanguage.label || videoDetails?.transcribe_language || 'English';
    const foundLang = languageOptions.find(
      (lang) => lang.label === currentLang,
    );
    return foundLang?.value || 'en';
  }, [reprocessLanguage, videoDetails?.transcribe_language, languageOptions]);

  // Handle language change event
  const handleLanguageChange = (value: string) => {
    setSelectedLanguage(value);
    const selectedLang = languageOptions.find((lang) => lang.value === value);
    if (selectedLang) {
      setReprocessLanguage(selectedLang as LanguageProps);
    }
  };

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

    const targetTranscript = findMissingTranscriptByTimestamp;
    if (!targetTranscript) return;

    try {
      if (transcriptByParagraphs && transcriptByParagraphs.length > 0) {
        const filteredParagraphs = transcriptByParagraphs.filter(
          (item) =>
            !(item._id === targetTranscript._id && item.is_missing_transcript),
        );

        if (filteredParagraphs.length !== transcriptByParagraphs.length) {
          setTranscriptByParagraphs(filteredParagraphs);
          await persistVideoTranscriptParagraphsIDB(
            videoDetails._id,
            true,
            0,
            filteredParagraphs,
          );
        }
      }

      // Update close captions
      if (closeCaptionDetails && closeCaptionDetails.length > 0) {
        const filteredSegments = closeCaptionDetails.filter(
          (item) =>
            !(item._id === targetTranscript._id && item.is_missing_transcript),
        );

        if (filteredSegments.length !== closeCaptionDetails.length) {
          setCloseCaptionDetails(filteredSegments);
          await persistVideoTranscriptCloseCaptionIDB(
            videoDetails._id,
            true,
            0,
            filteredSegments,
          );
        }
      }

      // Update sentences
      if (sentencesDetails && sentencesDetails.length > 0) {
        const filteredSentences = sentencesDetails.filter(
          (item) =>
            !(item._id === targetTranscript._id && item.is_missing_transcript),
        );

        if (filteredSentences.length !== sentencesDetails.length) {
          setSentencesDetails(filteredSentences);
          await persistVideoTranscriptSentencesIDB(
            videoDetails._id,
            true,
            0,
            filteredSentences,
          );
        }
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

      // Trigger refetch events for all data types
      await refetchAllDataTypes();

      // Clean up the processed missing transcript after a short delay to ensure refetch is complete
      setTimeout(async () => {
        await cleanupProcessedMissingTranscripts();
        resetReactVirtualized();
      }, 1000);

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
      <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-6 border-stroke-card p-8">
        <div className="flex w-full flex-col text-center text-text-paragraph">
          <h2 className="text-2xl font-semibold leading-[1.4]">
            Reprocess Missing Transcription
          </h2>
          <p className="text-balance text-sm text-placeholder-dark">
            Select the language used in this audio segment to improve
            transcription accuracy.
          </p>
        </div>

        <div className="flex w-full flex-col justify-start gap-2 text-text-paragraph">
          <div className="flex w-full justify-between">
            <p className="text-sm font-medium">Language</p>
            <p className="text-xs text-placeholder-dark">
              {timestamp_start} - {timestamp_end}
              {missing_transcript_duration !== 0 && (
                <span className="ml-1 text-xs text-placeholder-dark">
                  ({missing_transcript_duration.toFixed(5)}s)
                </span>
              )}
            </p>
          </div>

          <Combobox
            options={languageOptions}
            value={selectedLanguage || currentLanguageValue}
            onValueChange={handleLanguageChange}
            placeholder={
              reprocessLanguage.label ||
              videoDetails?.transcribe_language ||
              'English'
            }
            searchPlaceholder="Search languages..."
            emptyMessage="No language found."
            className="w-full"
          />

          <div className="mt-2 flex items-center gap-4">
            <div className="flex gap-1 rounded-md border border-[#1462EC] bg-[#1462EC]/10 px-2 py-1 text-[#1462EC]">
              <Icon.MagicWand className="size-4" />
              <p className="text-xs font-medium">
                Auto-detected: {videoDetails?.transcribe_language || 'English'}
              </p>
            </div>
            <p className="text-xs text-placeholder-dark">
              Based on transcript analysis
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            className="rounded-md"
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
            className="rounded-md"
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
