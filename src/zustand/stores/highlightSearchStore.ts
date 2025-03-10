import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface HighlightPosition {
  segmentIndex: number;
  textPosition: number;
  text: string;
  timestamp_start: string;
  globalIndex: number;
  chapterId?: string;
  transcription_segment: number;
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

  hideFOSHeader: boolean;
  setHideFOSHeader: (value: boolean) => void;

  isMatchCase: boolean;
  setIsMatchCase: (value: boolean) => void;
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

    hideFOSHeader: false,
    setHideFOSHeader: (value: boolean) => set({ hideFOSHeader: value }),

    isMatchCase: false,
    setIsMatchCase: (value: boolean) => set({ isMatchCase: value }),
  }),
);

export const useHighlightSearchStore =
  createStoreWithSelectors(highlightSearchStore);
