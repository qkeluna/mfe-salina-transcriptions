/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Sentences from '@/components/customs/idiom/Sentences';
import EditingToolbar from '@/components/customs/Transcription/NewWorkflow/EditingToolbar';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';
import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import useResetEdits from '@/hooks/useResetEdits';
import useTranslate from '@/hooks/useTranslate';
import {
  persistVideoTranscriptSentencesIDB,
  persistVideoTranslationIDB,
} from '@/lib/helpers/localforagehelper';
import {
  PendingSentenceEdits,
  TranscribeWord,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { getTranslationService } from '@/lib/utils';

/* eslint-disable no-restricted-syntax */
/* eslint-disable react/no-unknown-property */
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
    setPendingEdits,
    setIsTranscriptEditing,
    isTranslationsEditing,
  } = transcribeStore([
    'isTranscriptEditing',
    'isSavingEdits',
    'setIsSavingEdits',
    'pendingEdits',
    'setPendingEdits',
    'setIsTranscriptEditing',
    'isTranslationsEditing',
  ]);
  const { hideTranslatedData, isWordCountMatch, translationTargetLanguage } =
    useTranslatedStore([
      'hideTranslatedData',
      'isWordCountMatch',
      'translationTargetLanguage',
    ]);
  const { handleGetTranslationTranscript, showTranslatedSegments } =
    useTranslate();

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
        process_id: processId || '',
        timestamp_text: latestEdit.timestamp_text,
        ...(latestEdit.timestamp_start && {
          timestamp_start: latestEdit.timestamp_start,
        }),
      };
    });

    try {
      await batchUpdateSentence({
        process_id: processId || '',
        sentences: latestEdits as PendingSentenceEdits[],
      }).then((response) => {
        const responseData = response.data;

        if (responseData && responseData.sentences) {
          const updatedSentences = [...sentencesDetails];

          responseData.sentences.forEach((responseWord) => {
            for (let i = 0; i < updatedSentences.length; i += 1) {
              const sentence = updatedSentences[i];

              const wordIndex = sentence.words.findIndex(
                (word) => word.timestamp_start === responseWord.timestamp_start,
              );

              if (wordIndex !== -1) {
                const updatedWord: TranscribeWord = {
                  ...sentence.words[wordIndex],
                  timestamp_text: responseWord.word,
                  timestamp_end: responseWord.timestamp_end,
                  speaker: responseWord.speaker,
                  version: responseWord.version,
                  confidence: responseWord.confidence,
                  word: responseWord.word,
                };

                const updatedWords = [...sentence.words];
                updatedWords[wordIndex] = updatedWord;

                updatedSentences[i] = {
                  ...sentence,
                  words: updatedWords,
                  timestamp_text: updatedWords.map((w) => w.word).join(' '),
                };

                break;
              }
            }
          });

          persistVideoTranscriptSentencesIDB(
            processId || '',
            true,
            0,
            updatedSentences,
          ).then(() => {
            queryClient.invalidateQueries({
              queryKey: ['version-history'],
            });
            document.dispatchEvent(new CustomEvent('refetch-segments'));
            document.dispatchEvent(new CustomEvent('refetch-paragraphs'));

            setSentencesDetails(updatedSentences);
            resetReactVirtualized();

            setIsTranscriptEditing(false);
            setIsSavingEdits(false);
            setPendingEdits({});
          });
        }
      });
    } catch (error) {
      console.log('error', error);
      setIsSavingEdits(false);
    }
  };

  const handleUpdateTranslatedSentence = async () => {
    setIsSavingEdits(true);

    const latestEdits = Object.entries(pendingEdits).map(([, edits]) => {
      const latestEdit = edits[edits.length - 1];
      return {
        process_id: processId || '',
        timestamp_text: latestEdit.timestamp_text,
        ...(latestEdit.timestamp_start && {
          timestamp_start: latestEdit.timestamp_start,
        }),
      };
    });

    try {
      await batchUpdateTranslatedSentence({
        process_id: processId || '',
        sentences: latestEdits as PendingSentenceEdits[],
        model_used: getTranslationService(isWordCountMatch),
        target_translation_iso_code: targetTranslationISOCode || '',
      }).then((response) => {
        if (response.data && Array.isArray(response.data)) {
          const updatedTranslatedSentences = [...translatedSentencesDetails];

          response.data.forEach((item) => {
            const oldSentence = item.old_sentence;
            const newSentence = item.new_sentence;

            const oldSentenceIndex = updatedTranslatedSentences.findIndex(
              (sentence) =>
                sentence.timestamp_start === oldSentence.timestamp_start,
            );

            if (oldSentenceIndex !== -1) {
              updatedTranslatedSentences[oldSentenceIndex] = {
                ...updatedTranslatedSentences[oldSentenceIndex],
                words: newSentence.words.map((w: TranscribeWord) => ({
                  ...w,
                  _id: w._id,
                  word: w.word,
                  timestamp_start: w.timestamp_start,
                  timestamp_end: w.timestamp_end,
                  speaker: w.speaker,
                  version: w.version,
                  confidence: w.confidence,
                  timestamp_text: w.timestamp_text,
                })),
                timestamp_start: newSentence.timestamp_start,
                timestamp_end: newSentence.timestamp_end,
                sentence: newSentence.timestamp_text,
                _id: newSentence.sentence_id,
              };
            }
          });

          persistVideoTranslationIDB(
            processId || '',
            `${translationService}-${getTranslationService(isWordCountMatch)}`,
            targetTranslationISOCode || '',
            updatedTranslatedSentences,
            'sentence',
          ).then(() => {
            queryClient.invalidateQueries({
              queryKey: ['version-history-translated'],
            });

            setTranslatedSentencesDetails(updatedTranslatedSentences);
            resetReactVirtualized();

            handleGetTranslationTranscript({
              language: translationTargetLanguage,
              isWordCountMatchPayload: isWordCountMatch,
            });

            showTranslatedSegments({
              process_id: processId!,
              target_translation_iso_code: targetTranslationISOCode || '',
              model_used: getTranslationService(isWordCountMatch),
              skip: 1,
            });

            resetEdits();
          });
        }
      });
    } catch (error) {
      console.log('error', error);
      setIsSavingEdits(false);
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
