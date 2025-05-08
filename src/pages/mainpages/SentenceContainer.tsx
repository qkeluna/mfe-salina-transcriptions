/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Sentences from '@/components/customs/idiom/Sentences';
import EditingToolbar from '@/components/customs/Transcription/NewWorkflow/EditingToolbar';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';
import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useRefetchTranscriptById } from '@/hooks/useRefetchTranscriptById';
import useResetEdits from '@/hooks/useResetEdits';
import {
  persistVideoTranscriptSentencesIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import { populateWords } from '@/lib/helpers/stringHelpers';
import { SyncingStatus } from '@/lib/typings/ICommon';
import { PendingSentenceEdits } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { getTranslationService } from '@/lib/utils';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { AnimatePresence } from 'framer-motion';
import { memo } from 'react';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';

/**
 * This component serves as a container for displaying sentences related to idioms.
 * It provides the necessary context and manages the active sentence state.
 */
const SentenceContainer = () => {
  const queryClient = useQueryClient();
  const { batchUpdateSentence, batchUpdateTranslatedSentence } = batchUpdate();
  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const {
    sentenceActiveKey,
    sentencesDetails,
    setSentencesDetails,
    translatedSentencesDetails,
    setTranslatedSentencesDetails,
  } = useIdiomsStore([
    'sentenceActiveKey',
    'sentencesDetails',
    'setSentencesDetails',
    'translatedSentencesDetails',
    'setTranslatedSentencesDetails',
  ]);
  const {
    isTranscriptEditing,
    isSavingEdits,
    setIsSavingEdits,
    pendingEdits,
    isTranslationsEditing,
  } = transcribeStore([
    'isTranscriptEditing',
    'isSavingEdits',
    'setIsSavingEdits',
    'pendingEdits',
    'isTranslationsEditing',
  ]);
  const { hideTranslatedData, isWordCountMatch, translationTargetLanguage } =
    useTranslatedStore([
      'hideTranslatedData',
      'isWordCountMatch',
      'translationTargetLanguage',
    ]);
  const {
    refetchAllTranslatedTranscripts,
    getOverlappingTranscripts,
    refetchAllOriginalTranscripts,
  } = useRefetchTranscriptById();

  const { resetEdits } = useResetEdits();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationService = searchParams.get('translationService');
  const targetTranslationISOCode = searchParams.get('translationLanguage');

  const handleUpdateSentence = async () => {
    setIsSavingEdits(true);

    const latestEdits = Object.entries(pendingEdits).map(([, edits]) => {
      const latestEdit = edits[edits.length - 1];
      return {
        sentence_id: latestEdit.sentence_id,
        process_id: processId || '',
        timestamp_text: latestEdit.timestamp_text,
        ...(latestEdit.timestamp_start && {
          timestamp_start: latestEdit.timestamp_start,
        }),
        ...(latestEdit.timestamp_end && {
          timestamp_end: latestEdit.timestamp_end,
        }),
      };
    });

    try {
      const updatedSentences = [...sentencesDetails];

      let updatedParagraphIds: string[] = [];
      let updatedCaptionIds: string[] = [];

      latestEdits.forEach((edit) => {
        const index = updatedSentences.findIndex(
          (item) => item._id === edit.sentence_id,
        );

        if (index !== -1) {
          updatedSentences[index] = {
            ...updatedSentences[index],
            sentence: edit.timestamp_text,
            timestamp_start: edit.timestamp_start,
            timestamp_end: edit.timestamp_end,
            words: populateWords(edit.timestamp_text),
            syncing_status: 'pending',
          };
        }

        // Check for any overlap between the time ranges of the captions and paragraph
        updatedParagraphIds = getOverlappingTranscripts({
          edit,
          type: 'paragraph',
        });

        // Check for any overlap between the time ranges of the sentences and captions
        updatedCaptionIds = getOverlappingTranscripts({
          edit,
          type: 'close_caption',
        });
      });

      setSentencesDetails(updatedSentences);
      persistVideoTranscriptSentencesIDB(
        processId || '',
        true,
        0,
        updatedSentences,
      ).then(() => {
        resetEdits();
        resetReactVirtualized();
      });

      await batchUpdateSentence({
        process_id: processId || '',
        sentences: latestEdits as PendingSentenceEdits[],
      }).then(async (response) => {
        const responseData = response.data;

        if (responseData) {
          await refetchAllOriginalTranscripts({
            processId: processId || '',
            paragraph_ids: updatedParagraphIds,
            segment_ids: updatedCaptionIds,
            sentence_ids: latestEdits.map((item) => item.sentence_id),
          });

          queryClient.invalidateQueries({
            queryKey: ['version-history'],
          });
        }
      });
    } catch (error) {
      console.log('error', error);

      const failedTranscript = sentencesDetails.map((item) => ({
        ...item,
        syncing_status:
          item.syncing_status === 'pending'
            ? ('failed' as SyncingStatus)
            : item.syncing_status,
      }));

      setSentencesDetails(failedTranscript);

      persistVideoTranscriptSentencesIDB(
        processId || '',
        true,
        0,
        failedTranscript,
      );

      setIsSavingEdits(false);
    }
  };

  const handleUpdateTranslatedSentence = async () => {
    setIsSavingEdits(true);
    const modelUsed = getTranslationService(isWordCountMatch);

    const latestEdits = Object.entries(pendingEdits).map(([, edits]) => {
      const latestEdit = edits[edits.length - 1];
      return {
        sentence_id: latestEdit.sentence_id,
        timestamp_text: latestEdit.timestamp_text,
        ...(latestEdit.timestamp_start && {
          timestamp_start: latestEdit.timestamp_start,
        }),
        ...(latestEdit.timestamp_end && {
          timestamp_end: latestEdit.timestamp_end,
        }),
      };
    });

    try {
      const updatedTranslatedSentences = [...translatedSentencesDetails];

      let updatedCaptionIds: string[] = [];
      let updatedParagraphIds: string[] = [];

      latestEdits.forEach((edit) => {
        const index = updatedTranslatedSentences.findIndex(
          (item) => item._id === edit.sentence_id,
        );

        if (index !== -1) {
          updatedTranslatedSentences[index] = {
            ...updatedTranslatedSentences[index],
            sentence: edit.timestamp_text,
            timestamp_start: edit.timestamp_start,
            timestamp_end: edit.timestamp_end,
            words: populateWords(edit.timestamp_text),
            syncing_status: 'pending',
          };
        }

        // Check for any overlap between the time ranges of the captions and paragraph
        updatedCaptionIds = getOverlappingTranscripts({
          edit,
          type: 'close_caption',
          isTranslated: true,
        });

        // Check for any overlap between the time ranges of the sentences and paragraph
        updatedParagraphIds = getOverlappingTranscripts({
          edit,
          type: 'paragraph',
          isTranslated: true,
        });
      });

      setTranslatedSentencesDetails(updatedTranslatedSentences);

      persistVideoTranslationIDB(
        processId || '',
        `${translationService}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedSentences,
        'sentence',
      ).then(() => {
        resetEdits();
      });

      await batchUpdateTranslatedSentence({
        process_id: processId || '',
        sentences: latestEdits as PendingSentenceEdits[],
        model_used: getTranslationService(isWordCountMatch),
        target_translation_iso_code: targetTranslationISOCode || '',
      }).then(async (response) => {
        if (response.data && Array.isArray(response.data)) {
          await refetchAllTranslatedTranscripts({
            processId: processId || '',
            paragraph_ids: updatedParagraphIds,
            segment_ids: updatedCaptionIds,
            sentence_ids: latestEdits.map((item) => item.sentence_id),
            translationTargetLanguage,
          });
        }
      });
    } catch (error) {
      console.log('error', error);

      const updatedTranslatedData = translatedSentencesDetails.map((item) => {
        const newStatus: SyncingStatus = item.syncing_status ? 'failed' : '';

        return {
          ...item,
          syncing_status: newStatus,
        };
      });

      setTranslatedSentencesDetails(updatedTranslatedData);
      persistVideoTranslationIDB(
        processId || '',
        `${translationService || 'gpt'}-${modelUsed}`,
        targetTranslationISOCode || '',
        updatedTranslatedData,
        'sentence',
      );

      resetEdits();
    }
  };

  return (
    <div className="h-[100%] bg-red-500/0 transcript-content pt-1">
      <SentenceProvider>
        <Sentences active={sentenceActiveKey} />
      </SentenceProvider>

      <AnimatePresence>
        {isTranscriptEditing && (
          <EditingToolbar
            isTranscriptEditing={isTranscriptEditing}
            isTranslationsEditing={false}
            onTranscriptEditingClose={handleUpdateSentence}
            position={hideTranslatedData ? 'full' : 'left'}
            isSavingEdit={isSavingEdits}
            location="sentence"
          />
        )}

        {isTranslationsEditing && (
          <EditingToolbar
            isTranscriptEditing={false}
            isTranslationsEditing={isTranslationsEditing}
            onTranslationsEditingClose={handleUpdateTranslatedSentence}
            position="right"
            isSavingEdit={isSavingEdits}
            location="sentence"
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default memo(SentenceContainer);
