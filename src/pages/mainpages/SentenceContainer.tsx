/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Sentences from '@/components/customs/idiom/Sentences';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';

/* eslint-disable no-restricted-syntax */
/* eslint-disable react/no-unknown-property */
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { memo } from 'react';

/**
 * This component serves as a container for displaying sentences related to idioms.
 * It provides the necessary context and manages the active sentence state.
 */
const SentenceContainer = () => {
  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);

  return (
    <div className="h-[100%] bg-red-500/0 transcript-content pt-1">
      <SentenceProvider>
        <Sentences active={sentenceActiveKey} />
      </SentenceProvider>
    </div>
  );
};

export default memo(SentenceContainer);
