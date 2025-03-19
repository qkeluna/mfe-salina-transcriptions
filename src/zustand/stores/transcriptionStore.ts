import { SetState, create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';
import {
  TranscribeSegment,
  TranscribeSentence,
  TranscriptByParagraphs,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';

interface TranscribeState {
  // transcript by paragraphs
  transcriptByParagraphs: TranscriptByParagraphs[];
  setTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphs[],
  ) => void;
  addTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphs,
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
    transcriptByParagraphs: TranscriptByParagraphs[],
  ) => set({ transcriptByParagraphs }),
  addTranscriptByParagraphs: (transcriptByParagraphs: TranscriptByParagraphs) =>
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
