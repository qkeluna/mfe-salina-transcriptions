import { transcribeStore } from '@/zustand/stores';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { createContext, memo, useContext, useMemo } from 'react';

const TranscriptContext: any = createContext(null);

/**
 * Supplies transcript details to its child components via context.
 *
 * @param {ReactNode} props.children - The child components that will receive the transcript details.
 */
const TranscriptProviderComponent = ({ children }: any) => {
  const { transcriptDetails: transcriptDetailsResponse } = transcribeStore([
    'transcriptDetails',
  ]);

  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const transcriptByParagraphsMemo = useMemo(() => {
    return transcriptByParagraphs;
  }, [transcriptByParagraphs]);

  const transcriptDetails = useMemo(
    () => transcriptDetailsResponse,
    [transcriptDetailsResponse],
  );

  return (
    <TranscriptContext.Provider
      value={{ transcriptDetails, transcriptByParagraphsMemo }}
    >
      {children}
    </TranscriptContext.Provider>
  );
};

export const TranscriptProvider = memo(TranscriptProviderComponent);

export const useTranscriptContext = () => {
  const context = useContext(TranscriptContext);

  if (context === undefined)
    throw new Error('useTranscript must be used within a TranscriptProvider');

  return context;
};
