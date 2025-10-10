/* eslint-disable no-underscore-dangle */
import videoService from '@/dataServices/salina/new-workflow/videoService';
import {
  persistVideoTranscriptCloseCaptionIDB,
  persistVideoTranscriptParagraphsIDB,
  persistVideoTranscriptSentencesIDB,
} from '@/lib/helpers/localforagehelper';
import { ReprocessStatus, SyncingStatus } from '@/lib/typings/ICommon';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useSearchParams } from 'react-router-dom';

export const useTranscribe = () => {
  const { getParagraphById, getSegmentById, getSentenceById } = videoService();

  const { transcriptByParagraphs, setTranscriptByParagraphs } =
    transcriptionStore(['transcriptByParagraphs', 'setTranscriptByParagraphs']);

  const { closeCaptionDetails, setCloseCaptionDetails } = transcribeStore([
    'closeCaptionDetails',
    'setCloseCaptionDetails',
  ]);

  const { sentencesDetails, setSentencesDetails } = useIdiomsStore([
    'sentencesDetails',
    'setSentencesDetails',
  ]);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  // Refetch the paragraph by id, update the translated paragraph UI, and persist the updated paragraph to the IDB
  const handleUpdateOriginalParagraphById = async ({
    payload,
  }: {
    payload: {
      process_id: string;
      ids: string[];
      isChangeLanguage?: boolean;
    };
  }) => {
    try {
      const response = await getParagraphById(payload);

      if (response.data) {
        const clonedShowParagraphs = [...transcriptByParagraphs];

        // create map of updated paragraphs by ID
        const updatedParagraphsById = Object.fromEntries(
          response.data.map((item) => [item._id, item]),
        );

        const updatedParagraphs = clonedShowParagraphs.map((item) => {
          if (
            payload.ids.includes(item._id) &&
            updatedParagraphsById[item._id]
          ) {
            const updatedItem = updatedParagraphsById[item._id];

            return {
              ...item,
              timestamp_text:
                updatedItem.timestamp_text || updatedItem.text || '',
              timestamp_start:
                updatedItem.timestamp_start || item.timestamp_start,
              timestamp_end: updatedItem.timestamp_end || item.timestamp_end,
              words:
                updatedItem.words?.map((word) => ({
                  _id: word._id,
                  timestamp_text: word.timestamp_text || word.word || '',
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                  confidence: word.confidence || 1,
                  speaker: word.speaker || 'etc',
                })) || item.words,
              syncing_status: 'synced' as SyncingStatus,
              ...(payload.isChangeLanguage && {
                change_language_status: 'completed' as ReprocessStatus,
              }),
            };
          }
          return item;
        });

        setTranscriptByParagraphs(updatedParagraphs);

        setTimeout(() => {
          const paragraphsWithStatus = updatedParagraphs.map((item) => ({
            ...item,
            syncing_status:
              item.syncing_status === 'synced' ? '' : item.syncing_status,
            ...(payload.isChangeLanguage && {
              change_language_status:
                item.change_language_status === 'completed'
                  ? ''
                  : item.change_language_status,
            }),
          }));

          setTranscriptByParagraphs(paragraphsWithStatus);

          persistVideoTranscriptParagraphsIDB(
            processId || '',
            true,
            0,
            paragraphsWithStatus,
          );
        }, 3000);
      }
    } catch (error) {
      console.error(error);

      const updatedTranslatedData = transcriptByParagraphs.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
          ...(payload.isChangeLanguage && {
            change_language_status: item.change_language_status
              ? ('failed' as ReprocessStatus)
              : '',
          }),
        };
      });

      setTranscriptByParagraphs(updatedTranslatedData);

      persistVideoTranscriptParagraphsIDB(
        processId || '',
        true,
        0,
        updatedTranslatedData,
      );
    }
  };

  const handleUpdateOriginalSegmentsById = async ({
    payload,
  }: {
    payload: {
      process_id: string;
      ids: string[];
      isChangeLanguage?: boolean;
    };
  }) => {
    try {
      const response = await getSegmentById(payload);

      if (response.data) {
        const clonedShowCloseCaption = [...closeCaptionDetails];

        // create map of updated segments by ID
        const updatedSegmentsById = Object.fromEntries(
          response.data.map((item) => [item._id, item]),
        );
        const updatedSegments = clonedShowCloseCaption.map((item) => {
          if (payload.ids.includes(item._id) && updatedSegmentsById[item._id]) {
            const updatedItem = updatedSegmentsById[item._id];
            return {
              ...item,
              timestamp_text:
                updatedItem.timestamp_text || updatedItem.text || '',
              timestamp_start:
                updatedItem.timestamp_start || item.timestamp_start,
              timestamp_end: updatedItem.timestamp_end || item.timestamp_end,
              words:
                updatedItem.words?.map((word) => ({
                  _id: word._id,
                  timestamp_text: word.timestamp_text || word.word || '',
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                  confidence: word.confidence || 1,
                  speaker: word.speaker || 'etc',
                })) || item.words,
              syncing_status: 'synced' as SyncingStatus,
              ...(payload.isChangeLanguage && {
                change_language_status: 'completed' as ReprocessStatus,
              }),
            };
          }
          return item;
        });

        setCloseCaptionDetails(updatedSegments);

        setTimeout(() => {
          const segmentsWithStatus = updatedSegments.map((item) => ({
            ...item,
            syncing_status:
              item.syncing_status === 'synced' ? '' : item.syncing_status,
            ...(payload.isChangeLanguage && {
              change_language_status:
                item.change_language_status === 'completed'
                  ? ''
                  : item.change_language_status,
            }),
          }));

          setCloseCaptionDetails(segmentsWithStatus);

          persistVideoTranscriptCloseCaptionIDB(
            processId || '',
            true,
            0,
            segmentsWithStatus,
          );
        }, 3000);
      }
    } catch (error) {
      console.error(error);

      const updatedTranslatedData = closeCaptionDetails.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
          ...(payload.isChangeLanguage && {
            change_language_status: item.change_language_status
              ? ('failed' as ReprocessStatus)
              : '',
          }),
        };
      });

      setCloseCaptionDetails(updatedTranslatedData);

      persistVideoTranscriptCloseCaptionIDB(
        processId || '',
        true,
        0,
        updatedTranslatedData,
      );
    }
  };

  const handleUpdateOriginalSentencesById = async ({
    payload,
  }: {
    payload: {
      process_id: string;
      ids: string[];
      isChangeLanguage?: boolean;
    };
  }) => {
    try {
      const response = await getSentenceById(payload);

      if (response.data) {
        const clonedShowSentences = [...sentencesDetails];

        // create map of updated sentences by ID
        const updatedSentencesById = Object.fromEntries(
          response.data.map((item) => [item._id, item]),
        );

        const updatedSentences = clonedShowSentences.map((item) => {
          if (
            payload.ids.includes(item._id) &&
            updatedSentencesById[item._id]
          ) {
            const updatedItem = updatedSentencesById[item._id];
            return {
              ...item,
              sentence:
                updatedItem.timestamp_text || updatedItem.sentence || '',
              timestamp_start:
                updatedItem.timestamp_start || item.timestamp_start,
              timestamp_end: updatedItem.timestamp_end || item.timestamp_end,
              words:
                updatedItem.words?.map((word) => ({
                  _id: word._id,
                  timestamp_text: word.timestamp_text || word.word || '',
                  timestamp_start: word.timestamp_start,
                  timestamp_end: word.timestamp_end,
                  confidence: word.confidence || 1,
                  speaker: word.speaker || 'etc',
                })) || item.words,
              syncing_status: 'synced' as SyncingStatus,
              ...(payload.isChangeLanguage && {
                change_language_status: 'completed' as ReprocessStatus,
              }),
            };
          }
          return item;
        });

        setSentencesDetails(updatedSentences);

        setTimeout(() => {
          const sentencesWithStatus = updatedSentences.map((item) => ({
            ...item,
            syncing_status:
              item.syncing_status === 'synced' ? '' : item.syncing_status,
            ...(payload.isChangeLanguage && {
              change_language_status:
                item.change_language_status === 'completed'
                  ? ''
                  : item.change_language_status,
            }),
          }));

          setSentencesDetails(sentencesWithStatus);

          persistVideoTranscriptSentencesIDB(
            processId || '',
            true,
            0,
            sentencesWithStatus,
          );
        }, 3000);
      }
    } catch (error) {
      console.error(error);

      const updatedTranslatedData = sentencesDetails.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
          ...(payload.isChangeLanguage && {
            change_language_status: item.change_language_status
              ? ('failed' as ReprocessStatus)
              : '',
          }),
        };
      });

      setSentencesDetails(updatedTranslatedData);

      persistVideoTranscriptSentencesIDB(
        processId || '',
        true,
        0,
        updatedTranslatedData,
      );
    }
  };

  return {
    handleUpdateOriginalParagraphById,
    handleUpdateOriginalSegmentsById,
    handleUpdateOriginalSentencesById,
  };
};
