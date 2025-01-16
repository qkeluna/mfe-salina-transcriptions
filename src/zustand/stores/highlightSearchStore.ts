import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface HighlightPosition {
  segmentIndex: number;
  textPosition: number;
  text: string;
  timestamp_start: string;
  globalIndex: number;
  chapterId?: string;
}

interface SearchState {
  query: string;
  currentIndex: number;
  totalHighlights: number;
  currentCounter: number;
  positions: HighlightPosition[];
}

interface HighlightSearchState {
  original: SearchState;
  translated: SearchState;
  activeSearch: 'original' | 'translated' | null;

  setSearchQuery: (type: 'original' | 'translated', value: string) => void;
  setCurrentHighlightIndex: (
    type: 'original' | 'translated',
    index: number,
  ) => void;
  setTotalHighlights: (type: 'original' | 'translated', count: number) => void;
  resetCounter: (type: 'original' | 'translated') => void;
  incrementCounter: (type: 'original' | 'translated') => number;
  setHighlightPositions: (
    type: 'original' | 'translated',
    positions:
      | HighlightPosition[]
      | ((prev: HighlightPosition[]) => HighlightPosition[]),
  ) => void;
  setActiveSearch: (type: 'original' | 'translated' | null) => void;
}

const initialSearchState: SearchState = {
  query: '',
  currentIndex: -1,
  totalHighlights: 0,
  currentCounter: 0,
  positions: [],
};

export const highlightSearchStore = create<HighlightSearchState>(
  (set, get) => ({
    original: { ...initialSearchState },
    translated: { ...initialSearchState },
    activeSearch: null,

    setSearchQuery: (type, value) =>
      set((state) => ({
        [type]: { ...state[type], query: value },
        activeSearch: value ? type : null,
      })),

    setCurrentHighlightIndex: (type, index) =>
      set((state) => ({
        [type]: { ...state[type], currentIndex: index },
      })),

    setTotalHighlights: (type, count) =>
      set((state) => ({
        [type]: { ...state[type], totalHighlights: count },
      })),

    resetCounter: (type) =>
      set((state) => ({
        [type]: { ...state[type], currentCounter: 0 },
      })),

    incrementCounter: (type) => {
      const newCounter = get()[type].currentCounter + 1;
      set((state) => ({
        [type]: { ...state[type], currentCounter: newCounter },
      }));
      return newCounter;
    },

    setHighlightPositions: (type, positions) =>
      set((state) => ({
        [type]: {
          ...state[type],
          positions:
            typeof positions === 'function'
              ? positions(state[type].positions)
              : positions,
        },
      })),

    setActiveSearch: (type) => set({ activeSearch: type }),
  }),
);

export const useHighlightSearchStore =
  createStoreWithSelectors(highlightSearchStore);
