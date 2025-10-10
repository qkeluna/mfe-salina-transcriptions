/* eslint-disable no-underscore-dangle */
import {
  removeDuplicateObjectBaseOnTimestamp,
  sortByTimestampEnd,
  sortByTimestampStart,
} from '@/lib/helpers/stringHelpers';
import { ReprocessStatus } from '@/lib/typings/ICommon';
import {
  TranscribeSegment,
  TranscribeSentence,
  TranscriptByParagraphs,
  WebsocketTranscriptionResponse,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { SetState, create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

interface TranscribeState {
  // transcript by paragraphs
  transcriptByParagraphs: TranscriptByParagraphs[];

  setTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphs[],
  ) => void;

  addTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphs,
    sortBy?: 'timestamp_start' | 'timestamp_end',
  ) => void;

  updateParagraphReprocessStatus: (
    paragraphId: string,
    reprocessStatus: ReprocessStatus,
  ) => void;

  updateParagraphChangeLanguageStatus: (
    paragraphId: string,
    changeLanguageStatus: ReprocessStatus,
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

  // Activity Card States
  activityHeaderTitle: string;
  setActivityHeader: (value: string) => void;

  activityProgress: number;
  setActivityProgress: (value: number) => void;

  activityDuration: string;
  setActivityDuration: (value: string) => void;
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

      return {
        transcriptByParagraphs: reformattedData,
      };
    }),

  addTranscriptByParagraphs: (
    transcriptByParagraphs: TranscriptByParagraphs,
    sortBy: 'timestamp_start' | 'timestamp_end' = 'timestamp_start',
  ) =>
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

      let sortedData = [];
      if (sortBy === 'timestamp_end') {
        sortedData = sortByTimestampEnd(uniqueData);
      } else {
        sortedData = sortByTimestampStart(uniqueData);
      }

      return {
        transcriptByParagraphs: sortedData,
      };
    }),

  updateParagraphReprocessStatus: (
    paragraphId: string,
    reprocessStatus: ReprocessStatus,
  ) =>
    set((state) => ({
      transcriptByParagraphs: state.transcriptByParagraphs.map((paragraph) =>
        paragraph._id === paragraphId
          ? { ...paragraph, reprocess_status: reprocessStatus }
          : paragraph,
      ),
    })),

  updateParagraphChangeLanguageStatus: (
    paragraphId: string,
    changeLanguageStatus: ReprocessStatus,
  ) =>
    set((state) => ({
      transcriptByParagraphs: state.transcriptByParagraphs.map((paragraph) =>
        paragraph._id === paragraphId
          ? { ...paragraph, change_language_status: changeLanguageStatus }
          : paragraph,
      ),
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

  // Activity Card States
  activityHeaderTitle: '',
  setActivityHeader: (value: string) => set({ activityHeaderTitle: value }),

  activityProgress: 0,
  setActivityProgress: (value: number) => set({ activityProgress: value }),

  activityDuration: '0.00',
  setActivityDuration: (value: string) => set({ activityDuration: value }),
});

export const useTranscriptionStore = create<TranscribeState>()(
  zustandTranscribeStore,
);

export const transcriptionStore = createStoreWithSelectors(
  useTranscriptionStore,
);
