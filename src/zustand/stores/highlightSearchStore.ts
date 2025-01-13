import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

interface HighlightSearchState {
  searchQuery: string;
  currentHighlightIndex: number;
  totalHighlights: number;
  currentHighlightCounter: number;
  setSearchQuery: (value: string) => void;
  setCurrentHighlightIndex: (index: number) => void;
  setTotalHighlights: (count: number) => void;
  resetCounter: () => void;
  incrementCounter: () => number;
}

export const highlightSearchStore = create<HighlightSearchState>(
  (set, get) => ({
    searchQuery: '',
    currentHighlightIndex: -1,
    totalHighlights: 0,
    currentHighlightCounter: 0,

    setSearchQuery: (value: string) => set({ searchQuery: value }),

    setCurrentHighlightIndex: (index: number) =>
      set({ currentHighlightIndex: index }),

    setTotalHighlights: (count: number) => set({ totalHighlights: count }),

    resetCounter: () => set({ currentHighlightCounter: 0 }),

    incrementCounter: () => {
      const newCounter = get().currentHighlightCounter + 1;
      set({ currentHighlightCounter: newCounter });
      return newCounter;
    },
  }),
);

export const useHighlightSearchStore =
  createStoreWithSelectors(highlightSearchStore);
