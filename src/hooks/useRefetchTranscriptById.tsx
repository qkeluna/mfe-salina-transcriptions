/* eslint-disable no-underscore-dangle */
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranscriptSentencesIDB,
} from '@/lib/helpers/localforagehelper';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { useTranscribe } from './useTranscribe';
import useTranslate from './useTranslate';

export const useRefetchTranscriptById = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const { transcriptByParagraphs, setTranscriptByParagraphs } =
    transcriptionStore(['transcriptByParagraphs', 'setTranscriptByParagraphs']);

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

  const {
    showTranslatedData,
    showTranslatedCloseCaption,
    setShowTranslatedData,
    setShowTranslatedCloseCaption,
  } = useTranslatedStore([
    'showTranslatedData',
    'showTranslatedCloseCaption',
    'setShowTranslatedData',
    'setShowTranslatedCloseCaption',
  ]);

  const {
    translatedSentencesDetails,
    setTranslatedSentencesDetails,
    sentencesDetails,
    setSentencesDetails,
  } = useIdiomsStore([
    'translatedSentencesDetails',
    'setTranslatedSentencesDetails',
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  const {
    handleUpdateParagraphById,
    handleUpdateSegmentsById,
    handleUpdateSentencesById,
  } = useTranslate();

  const {
    handleUpdateOriginalParagraphById,
    handleUpdateOriginalSegmentsById,
    handleUpdateOriginalSentencesById,
  } = useTranscribe();

  // Get the IDs of the transcripts that are overlapping with the edit
  const getOverlappingTranscripts = ({
    edit,
    type,
    isTranslated = false,
    updateStatus = true,
  }: {
    edit: any; // pending edits
    type: 'paragraph' | 'close_caption' | 'sentence';
    isTranslated?: boolean;
    updateStatus?: boolean;
  }) => {
    const updatedTranscriptIds: string[] = [];
    let updatedData: any[] = [];

    // get the data from the store depending on the transcript type and view type
    if (isTranslated) {
      if (type === 'paragraph') {
        updatedData = [...showTranslatedData];
      } else if (type === 'close_caption') {
        updatedData = [...showTranslatedCloseCaption];
      } else if (type === 'sentence') {
        updatedData = [...translatedSentencesDetails];
      }
    } else if (!isTranslated) {
      if (type === 'paragraph') {
        updatedData = [...transcriptByParagraphs];
      } else if (type === 'close_caption') {
        updatedData = [...closeCaptionDetails];
      } else if (type === 'sentence') {
        updatedData = [...sentencesDetails];
      }
    }

    // check if the edit is overlapping with the data
    const overlappingTranscripts = updatedData.filter((item: any) => {
      const itemStart = timestampToSeconds(item.timestamp_start);
      const itemEnd = timestampToSeconds(item.timestamp_end);
      const editStart = timestampToSeconds(
        edit.timestamp_start || edit.paragraph_start,
      );
      const editEnd = timestampToSeconds(
        edit.timestamp_end || edit.paragraph_end,
      );

      return itemStart <= editEnd && itemEnd >= editStart;
    });

    // update the data with the pending status to be updated when the refetch is done
    if (updateStatus) {
      overlappingTranscripts.forEach((dataItem: any) => {
        const dataItemIndex = updatedData.findIndex(
          (p: any) => p._id === dataItem._id,
        );

        if (dataItemIndex !== -1) {
          updatedData[dataItemIndex] = {
            ...updatedData[dataItemIndex],
            syncing_status: 'pending',
          };
          updatedTranscriptIds.push(dataItem._id);
        }
      });
    }

    // update the data in the store depending on the transcript type and view type
    if (isTranslated) {
      if (type === 'paragraph') {
        setShowTranslatedData(updatedData);
      } else if (type === 'close_caption') {
        setShowTranslatedCloseCaption(updatedData);
      } else if (type === 'sentence') {
        setTranslatedSentencesDetails(updatedData);
      }
    } else if (!isTranslated) {
      if (type === 'paragraph') {
        setTranscriptByParagraphs(updatedData);
      } else if (type === 'close_caption') {
        setCloseCaptionDetails(updatedData);
      } else if (type === 'sentence') {
        setSentencesDetails(updatedData);
      }
    }

    return updatedTranscriptIds;
  };

  const refetchAllTranslatedTranscripts = async ({
    processId: refetchProcessId,
    paragraph_ids,
    segment_ids,
    sentence_ids,
    translationTargetLanguage,
  }: {
    processId: string;
    paragraph_ids: string[];
    segment_ids: string[];
    sentence_ids: string[];
    translationTargetLanguage: SelectedLanguage;
  }) => {
    try {
      await Promise.allSettled([
        paragraph_ids.length > 0 &&
          handleUpdateParagraphById({
            payload: {
              process_id: refetchProcessId,
              ids: paragraph_ids,
            },
            language: translationTargetLanguage,
          }),
        segment_ids.length > 0 &&
          handleUpdateSegmentsById({
            payload: {
              process_id: refetchProcessId,
              ids: segment_ids,
            },
            language: translationTargetLanguage,
          }),
        sentence_ids.length > 0 &&
          handleUpdateSentencesById({
            payload: {
              process_id: refetchProcessId,
              ids: sentence_ids,
            },
            language: translationTargetLanguage,
          }),
      ]);

      queryClient.invalidateQueries({
        queryKey: ['version-history-translated'],
      });
    } catch (error) {
      console.error('Error refetching transcripts:', error);
    }
  };

  const refetchAllOriginalTranscripts = async ({
    processId: refetchProcessId,
    paragraph_ids,
    segment_ids,
    sentence_ids,
    isChangeLanguage = false,
  }: {
    processId: string;
    paragraph_ids?: string[];
    segment_ids?: string[];
    sentence_ids?: string[];
    isChangeLanguage?: boolean;
  }) => {
    try {
      await Promise.allSettled([
        paragraph_ids &&
          paragraph_ids.length > 0 &&
          handleUpdateOriginalParagraphById({
            payload: {
              process_id: refetchProcessId,
              ids: paragraph_ids,
              isChangeLanguage,
            },
          }),
        segment_ids &&
          segment_ids.length > 0 &&
          handleUpdateOriginalSegmentsById({
            payload: {
              process_id: refetchProcessId,
              ids: segment_ids,
              isChangeLanguage,
            },
          }),
        sentence_ids &&
          sentence_ids.length > 0 &&
          handleUpdateOriginalSentencesById({
            payload: {
              process_id: refetchProcessId,
              ids: sentence_ids,
              isChangeLanguage,
            },
          }),
      ]);
    } catch (error) {
      console.error('Error refetching transcripts:', error);
    }
  };

  const clearSyncingStatus = async () => {
    if (transcriptByParagraphs && transcriptByParagraphs.length > 0) {
      const transcriptStatus = transcriptByParagraphs.map((item) => ({
        ...item,
        syncing_status:
          item.syncing_status === 'synced' ? '' : item.syncing_status,
      }));

      setTranscriptByParagraphs(transcriptStatus);
      persistVideoTranscriptParagraphsIDB(
        processId || '',
        true,
        0,
        transcriptStatus,
      );
    }

    // Clear close caption syncing statuses
    if (closeCaptionDetails && closeCaptionDetails.length > 0) {
      const closeCaptionStatus = closeCaptionDetails.map((item) => ({
        ...item,
        syncing_status:
          item.syncing_status === 'synced' ? '' : item.syncing_status,
      }));

      setCloseCaptionDetails(closeCaptionStatus);
      persistVideoTranscriptCloseCaptionIDB(
        processId || '',
        true,
        0,
        closeCaptionStatus,
      );
    }

    // Clear sentence syncing statuses
    if (sentencesDetails && sentencesDetails.length > 0) {
      const sentenceStatus = sentencesDetails.map((item) => ({
        ...item,
        syncing_status:
          item.syncing_status === 'synced' ? '' : item.syncing_status,
      }));

      setSentencesDetails(sentenceStatus);
      persistVideoTranscriptSentencesIDB(
        processId || '',
        true,
        0,
        sentenceStatus,
      );
    }
  };

  const refetchAllDataTypes = async ({
    dataType,
  }: {
    dataType: 'paragraph' | 'closecaption' | 'sentence' | 'all';
  }) => {
    if (dataType === 'paragraph') {
      document.dispatchEvent(new CustomEvent('refetch-segments'));
      await queryClient.invalidateQueries({
        queryKey: ['transcript-sentences-v1'],
      });
    } else if (dataType === 'closecaption') {
      document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
      await queryClient.invalidateQueries({
        queryKey: ['transcript-sentences-v1'],
      });
    } else if (dataType === 'sentence') {
      document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
      document.dispatchEvent(new CustomEvent('refetch-segments'));
    } else if (dataType === 'all') {
      document.dispatchEvent(new CustomEvent('refetch-paragraphs'));
      document.dispatchEvent(new CustomEvent('refetch-segments'));
      await queryClient.invalidateQueries({
        queryKey: ['transcript-sentences-v1'],
      });
    }
  };

  return {
    getOverlappingTranscripts,
    refetchAllTranslatedTranscripts,
    refetchAllOriginalTranscripts,
    refetchAllDataTypes,
    clearSyncingStatus,
  };
};
