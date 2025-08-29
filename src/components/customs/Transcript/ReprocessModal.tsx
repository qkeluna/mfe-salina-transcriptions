/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { Combobox, ComboboxOption } from '@/components/ui/combobox';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import useReprocessTranscript from '@/hooks/useReprocessTranscript';
import { persistVideoTranscriptParagraphsIDB } from '@/lib/helpers/localforagehelper';
import {
  decompressBase64,
  sortByTimestampStart,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { ReprocessStatus } from '@/lib/typings/ICommon';
import { LanguageProps } from '@/lib/typings/ISelectedLanguage';
import {
  TranscriptByParagraphs,
  WebsocketTranscriptionResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { transcribeStore } from '@/zustand/stores';
import {
  transcriptionStore,
  useTranscriptionStore,
} from '@/zustand/stores/transcriptionStore';
import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useWebSocket } from '../Wrappers/WebsocketProvider';

const ReprocessModal = ({
  open,
  onOpenChange,
  paragraphData,
  missing_transcript_duration,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paragraphData: TranscriptByParagraphs;
  missing_transcript_duration: number;
}) => {
  const { socket } = useWebSocket();
  const queryClient = useQueryClient();
  const { reprocessTranscript } = syncTranscript();
  const {
    mutateAsync: reprocessTranscriptMutation,
    isLoading: isLoadingReprocessTranscript,
  } = useMutation(reprocessTranscript);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { updateReprocessStatus } = useReprocessTranscript();

  const { videoDetails, setReprocessLanguage, reprocessLanguage } =
    transcribeStore([
      'videoDetails',
      'setReprocessLanguage',
      'reprocessLanguage',
    ]);

  const { addTranscriptByParagraphs, transcriptByParagraphs } =
    transcriptionStore(['addTranscriptByParagraphs', 'transcriptByParagraphs']);

  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [refetch, setRefetch] = useState(false);
  const [pendingTranscriptData, setPendingTranscriptData] =
    useState<TranscriptByParagraphs | null>(null);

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

  // Helper function to find paragraph by timestamp range when data comes from VideoTimelineAddCard
  const findParagraphByTimestamp = useMemo(() => {
    if (paragraphData && 'text' in paragraphData) {
      return paragraphData;
    }

    // find the corresponding paragraph in transcriptByParagraphs using timestamp range
    if (
      paragraphData &&
      paragraphData.timestamp_start &&
      paragraphData.timestamp_end
    ) {
      const targetStartSeconds = timestampToSeconds(
        paragraphData.timestamp_start,
      );
      const targetEndSeconds = timestampToSeconds(paragraphData.timestamp_end);

      // Find paragraph that overlaps with or contains the target timestamp range
      const matchingParagraph = transcriptByParagraphs.find((paragraph) => {
        const paragraphStartSeconds = timestampToSeconds(
          paragraph.timestamp_start,
        );
        const paragraphEndSeconds = timestampToSeconds(paragraph.timestamp_end);

        // Check if there's any overlap between the ranges
        return (
          (targetStartSeconds >= paragraphStartSeconds &&
            targetStartSeconds <= paragraphEndSeconds) ||
          (targetEndSeconds >= paragraphStartSeconds &&
            targetEndSeconds <= paragraphEndSeconds) ||
          (targetStartSeconds <= paragraphStartSeconds &&
            targetEndSeconds >= paragraphEndSeconds)
        );
      });

      if (matchingParagraph) {
        return matchingParagraph;
      }

      return {
        _id: paragraphData._id || `temp-${Date.now()}`,
        timestamp_start: paragraphData.timestamp_start,
        timestamp_end: paragraphData.timestamp_end,
        text: '',
        timestamp_text: '',
        words: [],
        is_missing_transcript: true,
        version: 0,
        speaker: 'etc',
      } as TranscriptByParagraphs;
    }

    return paragraphData;
  }, [paragraphData, transcriptByParagraphs]);

  // Handle language change event
  const handleLanguageChange = (value: string) => {
    setSelectedLanguage(value);
    const selectedLang = languageOptions.find((lang) => lang.value === value);
    if (selectedLang) {
      setReprocessLanguage(selectedLang as LanguageProps);
    }
  };

  // Post request to reprocess the transcript with the selected language
  const handleReprocess = async () => {
    if (!videoDetails || !currentLanguageValue) return;

    const targetParagraph = findParagraphByTimestamp;

    if (targetParagraph) {
      updateReprocessStatus({
        dataID: targetParagraph._id,
        status: 'processing',
        type: 'paragraph',
      });

      resetReactVirtualized();
    }

    try {
      await reprocessTranscriptMutation({
        process_id: videoDetails?._id || '',
        timestamp_start: targetParagraph.timestamp_start,
        timestamp_end: targetParagraph.timestamp_end,
        url: videoDetails?.file_url?.converted,
        target_language_iso: currentLanguageValue,
        file_type: videoDetails?.file_type,
        diarized: true,
      });

      onOpenChange(false);
      setRefetch(true);

      socket.emit('join_room', videoDetails?._id);
    } catch (error: any) {
      if (targetParagraph) {
        updateReprocessStatus({
          dataID: targetParagraph._id,
          status: 'failed',
          type: 'paragraph',
        });
      }

      toast({
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  // Helper function for finding closest missing transcript
  const findClosestMissingTranscript = (
    newTranscript: TranscriptByParagraphs,
    existingTranscripts: TranscriptByParagraphs[],
    toleranceMs: number = 1000, // 1 second tolerance
  ): TranscriptByParagraphs | null => {
    const newStart = timestampToSeconds(newTranscript.timestamp_start);
    const newEnd = timestampToSeconds(newTranscript.timestamp_end);

    return (
      existingTranscripts.find((transcript) => {
        if (!transcript.is_missing_transcript) return false;

        const existingStart = timestampToSeconds(transcript.timestamp_start);
        const existingEnd = timestampToSeconds(transcript.timestamp_end);

        // Check if timestamps overlap or are within tolerance
        const startDiff = Math.abs(newStart - existingStart) * 1000; // Convert to ms
        const endDiff = Math.abs(newEnd - existingEnd) * 1000;

        return startDiff <= toleranceMs && endDiff <= toleranceMs;
      }) || null
    );
  };

  // Helper function for replacing missing transcript with new data
  const replaceTranscriptByTimestampRange = (
    newTranscript: TranscriptByParagraphs,
    toleranceMs: number = 1000,
  ) => {
    const currentTranscripts =
      useTranscriptionStore.getState().transcriptByParagraphs;
    const targetTranscript = findClosestMissingTranscript(
      newTranscript,
      currentTranscripts,
      toleranceMs,
    );

    if (!targetTranscript) {
      addTranscriptByParagraphs(newTranscript, 'timestamp_end');
      return null;
    }

    const updatedTranscripts = currentTranscripts.map((transcript) =>
      transcript._id === targetTranscript._id
        ? {
            ...newTranscript,
            _id: targetTranscript._id,
            reprocess_status: 'completed' as ReprocessStatus,
            is_missing_transcript: false,
          }
        : transcript,
    );

    useTranscriptionStore.setState({
      transcriptByParagraphs: updatedTranscripts,
    });
    return targetTranscript._id;
  };

  // Handles saving the new transcript data to the store and indexed db after reprocessing
  const handleParagraphUpdate = async (
    newTranscript: TranscriptByParagraphs | null,
  ) => {
    if (!newTranscript) return;

    const replacedTranscriptId =
      replaceTranscriptByTimestampRange(newTranscript);

    if (replacedTranscriptId) {
      updateReprocessStatus({
        dataID: replacedTranscriptId,
        status: 'completed',
        type: 'paragraph',
      });
    }

    const latestTranscripts =
      useTranscriptionStore.getState().transcriptByParagraphs;

    try {
      document.dispatchEvent(new CustomEvent('refetch-segments'));

      // Invalidate queries to refetch data
      await queryClient.invalidateQueries({
        queryKey: ['transcript-sentences-v1'],
      });

      await persistVideoTranscriptParagraphsIDB(
        videoDetails?._id || '',
        true,
        0,
        latestTranscripts,
      );
    } catch (persistError) {
      toast({
        title: toastLang.error,
        description: 'Failed to save transcript data',
        variant: 'destructive',
        duration: 3000,
      });
    }

    resetReactVirtualized();
    setPendingTranscriptData(null);
    setRefetch(false);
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
        const transcriptionData =
          decompressedData as WebsocketTranscriptionResponse[];

        const mappedData = transcriptionData.map((item, index) => {
          return {
            _id: item._id,
            language_code: '',
            words: sortByTimestampStart(item.words ?? []),
            segments: sortByTimestampStart(
              item.segments.map((segment) => {
                return {
                  _id: segment._id,
                  timestamp_end: segment.timestamp_end,
                  timestamp_start: segment.timestamp_start,
                  timestamp_text: segment.timestamp_text,
                  words: sortByTimestampStart(segment.words ?? []),
                };
              }),
            ),
            timestamp_text: item.timestamp_text,
            timestamp_end: item.timestamp_end,
            timestamp_start: item.timestamp_start,
            transcription_segment: index,
          };
        });

        const extractTranscritionByParagraphs = mappedData.map((item) => {
          return {
            _id: item._id,
            timestamp_end: item.timestamp_end,
            timestamp_start: item.timestamp_start,
            version: 0,
            speaker: '',
            words: item.words.flatMap((word) => {
              return {
                _id: word._id,
                timestamp_end: word.timestamp_end,
                timestamp_start: word.timestamp_start,
                timestamp_text: word.word,
                speaker: word.speaker || '',
                version: 0,
                confidence: word.confidence,
              };
            }),
          };
        });

        setPendingTranscriptData(extractTranscritionByParagraphs[0]);
      }
    });

    // Handle completion status
    socket.on('transcription_response', async (data: string) => {
      try {
        const statusData = JSON.parse(data) as { status: string };

        if (statusData.status === 'done' && pendingTranscriptData) {
          await handleParagraphUpdate(pendingTranscriptData);
        } else if (statusData.status === 'error') {
          updateReprocessStatus({
            dataID: findParagraphByTimestamp._id,
            status: 'failed',
            type: 'paragraph',
          });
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
  }, [
    refetch,
    pendingTranscriptData,
    findParagraphByTimestamp._id,
    videoDetails?._id,
    resetReactVirtualized,
    addTranscriptByParagraphs,
    findParagraphByTimestamp,
  ]);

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
              {findParagraphByTimestamp.timestamp_start} -{' '}
              {findParagraphByTimestamp.timestamp_end}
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
            onClick={() => onOpenChange(false)}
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
