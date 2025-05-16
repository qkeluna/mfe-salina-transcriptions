import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export interface HighlightPosition {
  segmentIndex: number;
  textPosition: number;
  text: string;
  timestamp_start: string;
  globalIndex: number;
  chapterId?: number;
  transcription_segment: number;
  _id: string;
  originalItemIndex?: number;
  indexItemValue?: number;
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

  activeTranscriptType: 'both' | 'original' | 'translated';
  setActiveTranscriptType: (type: 'both' | 'original' | 'translated') => void;

  storedItems: any[];
  setStoredItems: (items: any[]) => void;

  textKey: 'timestamp_text' | 'sentence';
  setTextKey: (key: 'timestamp_text' | 'sentence') => void;
}

const initialSearchState: SearchState = {
  query: '',
  currentIndex: -1,
  totalHighlights: 0,
  currentCounter: 0,
  positions: [],
};

export const highlightSearchStore = create<HighlightSearchState>((set) => ({
  original: { ...initialSearchState },
  translated: { ...initialSearchState },
  combined: { ...initialSearchState },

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

  activeTranscriptType: 'both',
  setActiveTranscriptType: (type) => set({ activeTranscriptType: type }),

  storedItems: [],
  setStoredItems: (items: any[]) => set({ storedItems: items }),

  textKey: 'timestamp_text',
  setTextKey: (key: 'timestamp_text' | 'sentence') => set({ textKey: key }),
}));

export const useHighlightSearchStore =
  createStoreWithSelectors(highlightSearchStore);
