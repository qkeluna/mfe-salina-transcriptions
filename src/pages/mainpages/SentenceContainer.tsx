/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Sentences from '@/components/customs/idiom/Sentences';
import EditingToolbar from '@/components/customs/Transcription/NewWorkflow/EditingToolbar';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { persistVideoTranscriptSentencesIDB } from '@/lib/helpers/localforagehelper';
import {
  PendingSentenceEdits,
  TranscribeWord,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';

/* eslint-disable no-restricted-syntax */
/* eslint-disable react/no-unknown-property */
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { AnimatePresence } from 'framer-motion';
import { memo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * This component serves as a container for displaying sentences related to idioms.
 * It provides the necessary context and manages the active sentence state.
 */
const SentenceContainer = () => {
  const { batchUpdateSentence } = syncTranscript();
  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { sentenceActiveKey, sentencesDetails, setSentencesDetails } =
    useIdiomsStore([
      'sentenceActiveKey',
      'sentencesDetails',
      'setSentencesDetails',
    ]);
  const {
    isTranscriptEditing,
    isSavingEdits,
    setIsSavingEdits,
    pendingEdits,
    setPendingEdits,
    setIsTranscriptEditing,
  } = transcribeStore([
    'isTranscriptEditing',
    'isSavingEdits',
    'setIsSavingEdits',
    'pendingEdits',
    'setPendingEdits',
    'setIsTranscriptEditing',
  ]);
  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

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
      </AnimatePresence>
    </div>
  );
};

export default memo(SentenceContainer);
