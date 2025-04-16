import {
  TranscribeSegment,
  TranscribeSentence,
  TranscriptByParagraphs,
  WebsocketTranscriptionResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { SetState, create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';
import {
  removeDuplicateObjectBaseOnTimestamp,
  sortByTimestampStart,
} from '@/lib/helpers/stringHelpers';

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

  // transcription
  transcriptionAndSegments: WebsocketTranscriptionResponse[];
  setTranscriptionAndSegments: (
    transcriptionAndSegments: WebsocketTranscriptionResponse[],
  ) => void;

  addTranscriptionAndSegments: (
    transcriptionAndSegments: WebsocketTranscriptionResponse,
  ) => void;

  // transcript merge state
  // transcriptMergeState: TranscriptByParagraphs[][];
  // setTranscriptMergeState: (
  //   transcriptMergeState: TranscriptByParagraphs[],
  // ) => void;
  // addTranscriptMergeState: (
  //   transcriptMergeState: TranscriptByParagraphs[],
  // ) => void;
}

const zustandTranscribeStore = (set: SetState<TranscribeState>) => ({
  // transcript by sentences
  transcriptByParagraphs: [],

  setTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphs[],
  ) =>
    set(() => {
      const reformattedData = transcriptByParagraphs.map((item) => {
        return {
          ...item,
          words: item.words.filter((word) => !word.is_deleted),
        };
      });

      console.log({ reformattedData });

      return {
        transcriptByParagraphs: reformattedData,
      };
    }),

  addTranscriptByParagraphs: (transcriptByParagraphs: TranscriptByParagraphs) =>
    set((state) => {
      const combinedData = [
        ...state.transcriptByParagraphs,
        transcriptByParagraphs,
      ];

      const reformattedData = combinedData.map((item) => {
        return {
          ...item,
          words: item.words.filter((word) => !word.is_deleted),
        };
      });

      const uniqueData = removeDuplicateObjectBaseOnTimestamp(reformattedData);
      const sortedData = sortByTimestampStart(uniqueData);

      return {
        transcriptByParagraphs: sortedData,
      };
    }),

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

  transcriptionAndSegments: [],
  setTranscriptionAndSegments: (
    transcriptionAndSegments: WebsocketTranscriptionResponse[],
  ) => set({ transcriptionAndSegments }),
  addTranscriptionAndSegments: (
    transcriptionAndSegments: WebsocketTranscriptionResponse,
  ) =>
    set((state) => ({
      transcriptionAndSegments: [
        ...state.transcriptionAndSegments,
        transcriptionAndSegments,
      ],
    })),
});

export const useTranscriptionStore = create<TranscribeState>()(
  zustandTranscribeStore,
);

export const transcriptionStore = createStoreWithSelectors(
  useTranscriptionStore,
);
