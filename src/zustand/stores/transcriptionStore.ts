import {
  TranscribeSegment,
  TranscribeSentence,
  TranscriptByParagraphsWithoutSentences,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { SetState, create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

interface TranscribeState {
  // transcript by paragraphs
  transcriptByParagraphs: TranscriptByParagraphsWithoutSentences[];

  setTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphsWithoutSentences[],
  ) => void;

  addTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphsWithoutSentences,
  ) => void;

  // transcript by sentences
  transcriptBySentences: TranscribeSentence[];
  setTranscriptBySentences: (
    transcriptBySentences: TranscribeSentence[],
  ) => void;
  addTranscriptBySentences: (transcriptBySentences: TranscribeSentence) => void;

  // transcript by segments
  transcriptBySegments: TranscribeSegment[];
  setTranscriptBySegments: (transcriptBySegments: TranscribeSegment[]) => void;
  addTranscriptBySegments: (transcriptBySegments: TranscribeSegment) => void;
}

const zustandTranscribeStore = (set: SetState<TranscribeState>) => ({
  // transcript by sentences
  transcriptByParagraphs: [],
  setTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphsWithoutSentences[],
  ) => set({ transcriptByParagraphs }),
  addTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphsWithoutSentences,
  ) =>
    set((state) => ({
      transcriptByParagraphs: [
        ...state.transcriptByParagraphs,
        transcriptByParagraphs,
      ],
    })),

  // transcript by sentences
  transcriptBySentences: [],
  setTranscriptBySentences: (transcriptBySentences: TranscribeSentence[]) =>
    set({ transcriptBySentences }),
  addTranscriptBySentences: (transcriptBySentences: TranscribeSentence) =>
    set((state) => ({
      transcriptBySentences: [
        ...state.transcriptBySentences,
        transcriptBySentences,
      ],
    })),

  transcriptBySegments: [],
  setTranscriptBySegments: (transcriptBySegments: TranscribeSegment[]) =>
    set({ transcriptBySegments }),
  addTranscriptBySegments: (transcriptBySegments: TranscribeSegment) =>
    set((state) => ({
      transcriptBySegments: [
        ...state.transcriptBySegments,
        transcriptBySegments,
      ],
    })),
});

export const useTranscriptionStore = create<TranscribeState>()(
  zustandTranscribeStore,
);

export const transcriptionStore = createStoreWithSelectors(
  useTranscriptionStore,
);
