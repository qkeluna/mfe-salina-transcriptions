/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Sentences from '@/components/customs/idiom/Sentences';
import EditingToolbar from '@/components/customs/Transcription/NewWorkflow/EditingToolbar';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';

/* eslint-disable no-restricted-syntax */
/* eslint-disable react/no-unknown-property */
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { AnimatePresence } from 'framer-motion';
import { memo } from 'react';

/**
 * This component serves as a container for displaying sentences related to idioms.
 * It provides the necessary context and manages the active sentence state.
 */
const SentenceContainer = () => {
  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);
  const { isTranscriptEditing, isSavingEdits } = transcribeStore([
    'isTranscriptEditing',
    'isSavingEdits',
  ]);
  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);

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
            onTranscriptEditingClose={() => {}}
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
