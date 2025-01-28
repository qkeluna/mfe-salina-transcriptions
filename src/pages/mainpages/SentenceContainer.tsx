/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Sentences from '@/components/customs/idiom/Sentences';
import SentenceProvider from '@/components/customs/Wrappers/SentenceProvider';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { ContextType } from '@/zustand/stores/videoStore';
import { useOutletContext } from 'react-router-dom';

/**
 * This component serves as a container for displaying sentences related to idioms.
 * It provides the necessary context and manages the active sentence state.
 */
const SentenceContainer = () => {
  const outletContext = useOutletContext<ContextType>();
  const { sentenceActiveKey } = useIdiomsStore(['sentenceActiveKey']);

  return (
    <div className="h-min-[100%] bg-red-500/0 transcript-content">
      <SentenceProvider>
        <Sentences active={sentenceActiveKey} outletContext={outletContext} />
      </SentenceProvider>
    </div>
  );
};

export default SentenceContainer;
