/* eslint-disable no-underscore-dangle */
import { toast } from '@/components/ui/use-toast';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import {
  getVideoDataIDB,
  getVideoTranscriptCloseCaptionIDB,
  getVideoTranscriptIDB,
  getVideoTranscriptSentencesIDB,
  persistVideoDataIDB,
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranscriptSentencesIDB,
} from '@/lib/helpers/localforagehelper';
import {
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  TranscribeSegment,
  TranscribeSentence,
  TranscriptByParagraphs,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { idiomsStore, useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import {
  transcriptionStore,
  useTranscriptionStore,
} from '@/zustand/stores/transcriptionStore';
import { IVideoDataDB } from '@/zustand/stores/videoStore';
import { useState } from 'react';
import { useReactVirtualizeHelpers } from './useReactVirtualizeHelpers';

export interface MissingTranscript {
  failed: boolean;
  audiO_file: string;
  language_code: string;
  text: string;
  confidence: number;
  language_confidence: number;
  transcription_backend: string;
  start: number;
  end: number;
  duration: number;
  type:
    | 'missing transcription'
    | 'missing transcription_merged'
    | 'missing_start'
    | 'missing_end';
}

export interface IMissingTranscriptResponse {
  data: MissingTranscript[];
  success: boolean;
}

const useMissingTranscripts = () => {
  const { getMissingTranscript } = syncTranscript();

  const { setTranscriptByParagraphs } = transcriptionStore([
    'setTranscriptByParagraphs',
  ]);

  const { setCloseCaptionDetails } = transcribeStore([
    'setCloseCaptionDetails',
  ]);

  const { setSentencesDetails } = useIdiomsStore(['setSentencesDetails']);

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const [isLoadingMissingTranscripts, setIsLoadingMissingTranscripts] =
    useState(false);

  const generateRandomId = (): string => {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  };

  const returnToast = ({
    type,
    description,
  }: {
    type: 'missing' | 'complete' | 'searching' | 'error';
    description?: string;
  }) => {
    switch (type) {
      case 'missing':
        return toast({
          title: 'Missing transcripts',
          description:
            description || 'Reprocess transcribing to complete transcripts.',
          variant: 'destructive',
          duration: 3000,
        });
      case 'complete':
        return toast({
          title: 'All transcripts complete',
          description: description || 'No missing transcripts detected.',
          variant: 'success',
          duration: 3000,
        });
      case 'searching':
        return toast({
          title: 'Scanning transcripts',
          description: description || 'Searching for missing entries...',
          variant: 'default',
          duration: 3000,
        });
      case 'error':
        return toast({
          title: toastLang.error,
          description: description || errorLang.tryAgain,
          variant: 'destructive',
          duration: 3000,
        });
      default:
        return null;
    }
  };

  const updateMissingTranscriptCheckStatus = async (
    processId: string,
    hasChecked: boolean,
    hasMissingTranscripts: boolean,
  ) => {
    try {
      const existingData = await getVideoDataIDB(processId);
      if (existingData) {
        const updatedData: IVideoDataDB = {
          ...existingData,
          missing_transcript_check: {
            hasChecked,
            lastCheckedAt: new Date().toISOString(),
            hasMissingTranscripts,
          },
        };
        await persistVideoDataIDB(processId, updatedData);
      }
    } catch (error) {
      // Failed to update missing transcript check status
    }
  };

  const insertMissingTranscripts = async (
    missingTranscriptData: MissingTranscript[],
    processId: string,
  ) => {
    const transcriptIDB = await getVideoTranscriptIDB(processId);
    const latestTranscripts =
      useTranscriptionStore.getState().transcriptByParagraphs;
    const closeCaptionIDB = await getVideoTranscriptCloseCaptionIDB(processId);
    const mergedMissingTranscripts = missingTranscriptData;

    // update check status to indicate missing transcripts
    await updateMissingTranscriptCheckStatus(
      processId,
      true,
      mergedMissingTranscripts.length > 0,
    );

    if (mergedMissingTranscripts.length === 0) {
      returnToast({ type: 'complete' });
      return;
    }

    // Generate same IDs for each missing transcript gap
    const missingTranscriptIds = mergedMissingTranscripts.map(() => ({
      gapId: generateRandomId(),
      wordId: generateRandomId(),
    }));

    // convert missing transcripts to TranscriptByParagraphs format
    const newMissingParagraphs: TranscriptByParagraphs[] =
      mergedMissingTranscripts.map((missingTranscript, index) => {
        const { gapId, wordId } = missingTranscriptIds[index];

        const missingParagraph: TranscriptByParagraphs = {
          _id: gapId,
          timestamp_start: convertSecondsToTimestamp(missingTranscript.start),
          timestamp_end: convertSecondsToTimestamp(missingTranscript.end),
          version: 1,
          timestamp_text: missingTranscript.text || 'Missing Transcript',
          text: missingTranscript.text || 'Missing Transcript',
          words: [
            {
              _id: wordId,
              timestamp_text: missingTranscript.text || 'Missing Transcript',
              timestamp_start: convertSecondsToTimestamp(
                missingTranscript.start,
              ),
              timestamp_end: convertSecondsToTimestamp(missingTranscript.end),
              speaker: 'missing',
              version: 1,
              confidence: missingTranscript.confidence,
              word: missingTranscript.text || 'Missing',
              word_segment_idx: 0,
              word_id: wordId,
              is_deleted: false,
            },
          ],
          syncing_status: undefined,
          is_missing_transcript: true,
          missing_transcript_duration: missingTranscript.duration,
        };

        return missingParagraph;
      });

    // convert missing transcripts to TranscribeSegment format for close captions
    const newMissingSegments: TranscribeSegment[] =
      mergedMissingTranscripts.map((missingTranscript, index) => {
        const { gapId, wordId } = missingTranscriptIds[index];

        const missingSegment: TranscribeSegment = {
          _id: gapId,
          timestamp_start: convertSecondsToTimestamp(missingTranscript.start),
          timestamp_end: convertSecondsToTimestamp(missingTranscript.end),
          timestamp_text: missingTranscript.text || 'Missing Transcript',
          speaker: 'missing',
          version: 1,
          words: [
            {
              _id: wordId,
              timestamp_text: missingTranscript.text || 'Missing Transcript',
              timestamp_start: convertSecondsToTimestamp(
                missingTranscript.start,
              ),
              timestamp_end: convertSecondsToTimestamp(missingTranscript.end),
              speaker: 'missing',
              version: 1,
              confidence: missingTranscript.confidence,
              word: missingTranscript.text || 'Missing',
              word_segment_idx: 0,
              is_deleted: false,
            },
          ],
          syncing_status: undefined,
          is_missing_transcript: true,
          missing_transcript_duration: missingTranscript.duration,
        };

        return missingSegment;
      });

    // combine existing data with new missing data for each type, filtering duplicates
    const existingTranscripts = transcriptIDB?.data || latestTranscripts || [];
    const existingSegments = closeCaptionIDB?.data || [];

    // Filter out missing transcripts that already exist based on timestamp range
    const filteredNewMissingParagraphs = newMissingParagraphs.filter(
      (newParagraph) => {
        return !existingTranscripts.some(
          (existing: TranscriptByParagraphs) =>
            existing.is_missing_transcript &&
            existing.timestamp_start === newParagraph.timestamp_start &&
            existing.timestamp_end === newParagraph.timestamp_end,
        );
      },
    );

    const filteredNewMissingSegments = newMissingSegments.filter(
      (newSegment) => {
        return !existingSegments.some(
          (existing: TranscribeSegment) =>
            existing.is_missing_transcript &&
            existing.timestamp_start === newSegment.timestamp_start &&
            existing.timestamp_end === newSegment.timestamp_end,
        );
      },
    );

    const combinedTranscripts = [
      ...existingTranscripts,
      ...filteredNewMissingParagraphs,
    ];

    const combinedSegments = [
      ...existingSegments,
      ...filteredNewMissingSegments,
    ];

    // Only proceed if there are new missing transcripts to add
    if (
      filteredNewMissingParagraphs.length === 0 &&
      filteredNewMissingSegments.length === 0
    ) {
      // Check if there are any existing missing transcripts to show toast
      const hasExistingMissing =
        existingTranscripts.some(
          (transcript: TranscriptByParagraphs) =>
            transcript.is_missing_transcript,
        ) ||
        existingSegments.some(
          (segment: TranscribeSegment) => segment.is_missing_transcript,
        );

      if (hasExistingMissing) {
        returnToast({ type: 'missing' });
      } else {
        returnToast({ type: 'complete' });
      }
      return;
    }

    // sort all data by timestamp_end
    const sortedTranscripts = combinedTranscripts.sort(
      (a, b) =>
        timestampToSeconds(a.timestamp_end) -
        timestampToSeconds(b.timestamp_end),
    );

    const sortedSegments = combinedSegments.sort(
      (a, b) =>
        timestampToSeconds(a.timestamp_end) -
        timestampToSeconds(b.timestamp_end),
    );

    // update stores
    setTranscriptByParagraphs(sortedTranscripts);
    setCloseCaptionDetails(sortedSegments);

    // persist all data to IndexedDB
    Promise.all([
      persistVideoTranscriptParagraphsIDB(
        processId || '',
        true,
        0,
        sortedTranscripts,
      ),
      persistVideoTranscriptCloseCaptionIDB(
        processId || '',
        true,
        0,
        sortedSegments,
      ),
    ]).then(() => {
      resetReactVirtualized();
      returnToast({ type: 'missing' });
    });
  };

  const getMissingTranscripts = async (
    processId: string,
    forceRefresh: boolean = false,
  ) => {
    if (isLoadingMissingTranscripts) return;

    try {
      setIsLoadingMissingTranscripts(true);

      if (!forceRefresh) {
        const videoData = await getVideoDataIDB(processId);
        const checkStatus = videoData?.missing_transcript_check;
        const latestTranscripts =
          useTranscriptionStore.getState().transcriptByParagraphs;

        if (checkStatus?.hasChecked) {
          if (checkStatus.hasMissingTranscripts) {
            let hasMissingTranscripts = false;

            // Check Zustand store first, then fall back to IndexedDB
            if (latestTranscripts && latestTranscripts.length > 0) {
              hasMissingTranscripts = latestTranscripts.some(
                (paragraph: TranscriptByParagraphs) =>
                  paragraph.is_missing_transcript === true,
              );
            } else {
              const transcript = await getVideoTranscriptIDB(processId);
              hasMissingTranscripts =
                transcript?.data?.some(
                  (paragraph: TranscriptByParagraphs) =>
                    paragraph.is_missing_transcript === true,
                ) || false;
            }

            if (hasMissingTranscripts) {
              returnToast({ type: 'missing' });
            }
          }
          return;
        }
      }

      returnToast({ type: 'searching' });

      const transcript = await getVideoTranscriptIDB(processId);

      // Check if missing transcripts already exist in IndexedDB
      const hasMissingTranscripts = transcript?.data?.some(
        (paragraph: TranscriptByParagraphs) =>
          paragraph.is_missing_transcript === true,
      );

      if (hasMissingTranscripts && !forceRefresh) {
        // Update check status if not already set
        await updateMissingTranscriptCheckStatus(processId, true, true);

        returnToast({ type: 'missing' });
        return;
      }

      // Call API to get missing transcripts
      const response = await getMissingTranscript({
        process_id: processId,
      });

      if (response.data && response.data.length > 0) {
        await insertMissingTranscripts(response.data, processId);
      } else {
        await updateMissingTranscriptCheckStatus(processId, true, false);
        returnToast({ type: 'complete' });
      }
    } catch (error: any) {
      returnToast({
        type: 'error',
        description: error.response?.data.message || errorLang.tryAgain,
      });
      throw error;
    } finally {
      setIsLoadingMissingTranscripts(false);
    }
  };

  /**
   * Insert missing transcripts specifically for sentences only
   */
  const insertMissingSentenceTranscripts = async (
    missingTranscriptData: MissingTranscript[],
    processId: string,
  ) => {
    const { sentencesDetails } = idiomsStore.getState();
    const transcriptIDB = await getVideoTranscriptIDB(processId);
    const closeCaptionIDB = await getVideoTranscriptCloseCaptionIDB(processId);
    const mergedMissingTranscripts = missingTranscriptData;

    if (mergedMissingTranscripts.length === 0) {
      return;
    }

    // reuse existing IDs from transcript and close caption data or generate new ones
    const missingTranscriptIds = mergedMissingTranscripts.map(
      (missingTranscript) => {
        const startTime = convertSecondsToTimestamp(missingTranscript.start);
        const endTime = convertSecondsToTimestamp(missingTranscript.end);

        const existingParagraph = transcriptIDB?.data?.find(
          (paragraph: TranscriptByParagraphs) =>
            paragraph.is_missing_transcript &&
            paragraph.timestamp_start === startTime &&
            paragraph.timestamp_end === endTime,
        );

        if (existingParagraph) {
          return {
            gapId: existingParagraph._id,
            wordId: existingParagraph.words[0]?._id || generateRandomId(),
          };
        }

        const existingSegment = closeCaptionIDB?.data?.find(
          (segment: TranscribeSegment) =>
            segment.is_missing_transcript &&
            segment.timestamp_start === startTime &&
            segment.timestamp_end === endTime,
        );

        if (existingSegment) {
          return {
            gapId: existingSegment._id,
            wordId: existingSegment.words[0]?._id || generateRandomId(),
          };
        }

        // Generate new IDs if no existing ones found
        return {
          gapId: generateRandomId(),
          wordId: generateRandomId(),
        };
      },
    );

    // Convert missing transcripts to TranscribeSentence format for sentences
    const newMissingSentences: TranscribeSentence[] =
      mergedMissingTranscripts.map((missingTranscript, index) => {
        const { gapId, wordId } = missingTranscriptIds[index];

        const missingSentence: TranscribeSentence = {
          _id: gapId,
          timestamp_start: convertSecondsToTimestamp(missingTranscript.start),
          timestamp_end: convertSecondsToTimestamp(missingTranscript.end),
          version: 1,
          timestamp_text: missingTranscript.text || 'Missing Transcript',
          sentence: missingTranscript.text || 'Missing Transcript',
          sentence_idx: 0,
          words: [
            {
              _id: wordId,
              timestamp_text: missingTranscript.text || 'Missing Transcript',
              timestamp_start: convertSecondsToTimestamp(
                missingTranscript.start,
              ),
              timestamp_end: convertSecondsToTimestamp(missingTranscript.end),
              speaker: 'missing',
              version: 1,
              confidence: missingTranscript.confidence,
              word: missingTranscript.text || 'Missing',
              word_segment_idx: 0,
              is_deleted: false,
            },
          ],
          syncing_status: undefined,
          is_missing_transcript: true,
          missing_transcript_duration: missingTranscript.duration,
        };

        return missingSentence;
      });

    // Combine existing data with new missing data for sentences
    const combinedSentences = [
      ...(sentencesDetails || []),
      ...newMissingSentences,
    ];

    // Sort sentences by timestamp_start
    const sortedSentences = combinedSentences.sort(
      (a, b) =>
        timestampToSeconds(a.timestamp_start) -
        timestampToSeconds(b.timestamp_start),
    );

    const reindexedSentences = sortedSentences.map((sentence, index) => ({
      ...sentence,
      sentence_idx: index,
    }));

    setSentencesDetails(reindexedSentences);

    await persistVideoTranscriptSentencesIDB(
      processId || '',
      true,
      0,
      reindexedSentences,
    );

    resetReactVirtualized();
  };

  /**
   * Get missing transcripts specifically for sentences only
   * This function only updates sentences and does not display any toasts
   */
  const getMissingSentenceTranscripts = async (processId: string) => {
    if (isLoadingMissingTranscripts) return;

    // Check if missing transcripts have already been processed for sentences
    let hasMissingTranscripts = false;
    try {
      const sentencesIDB = await getVideoTranscriptSentencesIDB(processId);
      hasMissingTranscripts =
        sentencesIDB?.data?.some(
          (sentence: TranscribeSentence) =>
            sentence.is_missing_transcript === true,
        ) || false;
    } catch {
      hasMissingTranscripts = false;
    }

    // If no missing transcripts found in IndexedDB, check current store
    if (!hasMissingTranscripts) {
      const { sentencesDetails } = idiomsStore.getState();
      if (sentencesDetails && sentencesDetails.length > 0) {
        hasMissingTranscripts = sentencesDetails.some(
          (sentence) => sentence.is_missing_transcript === true,
        );
      }
    }

    if (hasMissingTranscripts) return;

    try {
      setIsLoadingMissingTranscripts(true);

      // Call API to get missing transcripts
      const response = await getMissingTranscript({
        process_id: processId,
      });

      if (response.data && response.data.length > 0) {
        await insertMissingSentenceTranscripts(response.data, processId);
      }
    } catch (error: any) {
      // silently handle errors
    } finally {
      setIsLoadingMissingTranscripts(false);
    }
  };

  /**
   * Clear the missing transcript check status for a process
   * Useful when transcription is reprocessed or updated
   */
  const clearMissingTranscriptCheckStatus = async (processId: string) => {
    await updateMissingTranscriptCheckStatus(processId, false, false);
  };

  return {
    getMissingTranscripts,
    getMissingSentenceTranscripts,
    isLoadingMissingTranscripts,
    clearMissingTranscriptCheckStatus,
  };
};

export default useMissingTranscripts;
