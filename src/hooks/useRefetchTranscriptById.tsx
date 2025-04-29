/* eslint-disable no-underscore-dangle */
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useQueryClient } from 'react-query';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { useTranslatedStore } from '@/zustand/stores';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import useTranslate from './useTranslate';

export const useRefetchTranscriptById = () => {
  const queryClient = useQueryClient();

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

  const { translatedSentencesDetails, setTranslatedSentencesDetails } =
    useIdiomsStore([
      'translatedSentencesDetails',
      'setTranslatedSentencesDetails',
    ]);

  const {
    handleUpdateParagraphById,
    handleUpdateSegmentsById,
    handleUpdateSentencesById,
  } = useTranslate();

  // Get the IDs of the transcripts that are overlapping with the edit
  const getOverlappingTranscripts = ({
    edit,
    type,
  }: {
    edit: any; // pending edits
    type: 'paragraph' | 'close_caption' | 'sentence';
  }) => {
    const updatedTranscriptIds: string[] = [];
    let updatedData: any[] = [];

    if (type === 'paragraph') {
      updatedData = [...showTranslatedData];
    } else if (type === 'close_caption') {
      updatedData = [...showTranslatedCloseCaption];
    } else if (type === 'sentence') {
      updatedData = [...translatedSentencesDetails];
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

    if (type === 'paragraph') {
      setShowTranslatedData(updatedData);
    } else if (type === 'close_caption') {
      setShowTranslatedCloseCaption(updatedData);
    } else if (type === 'sentence') {
      setTranslatedSentencesDetails(updatedData);
    }

    return updatedTranscriptIds;
  };

  const refetchAllTranslatedTranscripts = async ({
    processId,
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
        handleUpdateParagraphById({
          payload: {
            process_id: processId,
            ids: paragraph_ids,
          },
          language: translationTargetLanguage,
        }),
        handleUpdateSegmentsById({
          payload: {
            process_id: processId,
            ids: segment_ids,
          },
          language: translationTargetLanguage,
        }),
        handleUpdateSentencesById({
          payload: {
            process_id: processId,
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

  return {
    getOverlappingTranscripts,
    refetchAllTranslatedTranscripts,
  };
};
