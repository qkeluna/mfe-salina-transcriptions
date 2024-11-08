import { create } from 'zustand';
import { TranscriptWordProps } from './transcribeStore';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export type ChapterItemType = {
  id: number;
  title: string;
  summary: string[];
  timestamp_start: string;
  timestamp_end: string;
  isActive: boolean;
};

type ChapterType = {
  processID: string;
  chatJoinedTextResponse: string;
  chapterize: ChapterItemType[];
  isTyping: boolean;
  isDone: boolean;
};

export type SentenceTranslate = {
  segment_idx: number;
  timestamp_text: string;
  timestamp_end: string;
  timestamp_start: string;
};

export type ChapterWords = {
  [chapterId: number]: TranscriptWordProps[];
};

export type ChapterSentenceTranslate = {
  [chapterId: number]: SentenceTranslate[];
};

type ChapterStoreType = {
  chapter: ChapterType;
  setChapter: (response: Partial<ChapterType>) => void;

  isEditingTimeStamp: boolean;
  setIsEditingTimeStamp: (response: boolean) => void;

  toUpdateTimestamp: string;
  setToUpdateTimestamp: (response: string) => void;

  toEditChapterIndex: number;
  setToEditChapterIndex: (response: number) => void;

  activeChapter: ChapterItemType | null;
  setActiveChapter: (value: ChapterItemType | null) => void;

  isGenerating: boolean;
  setIsGenerating: (response: boolean) => void;

  isChaptersTabDisabled: boolean;
  setIsChaptersTabDisabled: (response: boolean) => void;
};

const chapterInitialValue = {
  processID: '',
  chatJoinedTextResponse: '',
  isTyping: false,
  chapterize: [],
  isDone: false,
};

export const chapterStore = create<ChapterStoreType>((set) => ({
  chapter: chapterInitialValue,
  setChapter: (response) =>
    set((state) => ({
      ...state,
      chapter: { ...state.chapter, ...response },
    })),

  isEditingTimeStamp: false,
  setIsEditingTimeStamp: (reponse) =>
    set((state) => ({ ...state, isEditingTimeStamp: reponse })),

  toUpdateTimestamp: '',
  setToUpdateTimestamp: (reponse) =>
    set((state) => ({ ...state, toUpdateTimestamp: reponse })),

  toEditChapterIndex: 1,
  setToEditChapterIndex: (reponse) =>
    set((state) => ({ ...state, toEditChapterIndex: reponse })),

  activeChapter: null,
  setActiveChapter: (response) => set({ activeChapter: response }),

  isGenerating: false,
  setIsGenerating: (response) => set({ isGenerating: response }),

  isChaptersTabDisabled: false,
  setIsChaptersTabDisabled: (response) =>
    set((state) => ({ ...state, isChaptersTabDisabled: response })),
}));

export const useChapterStore = createStoreWithSelectors(chapterStore);
