import { create } from 'zustand';

type SummaryType = {
  chatJoinedTextResponse: string | undefined | null;
  isTyping: boolean;
  isDone: boolean;
};

type SummaryStoreType = {
  summary: SummaryType;
  setSummary: (response: Partial<SummaryType>) => void;
};

const summaryInitalValue: SummaryType = {
  chatJoinedTextResponse: '',
  isTyping: false,
  isDone: true,
};

export const useSummaryStore = create<SummaryStoreType>((set) => ({
  summary: summaryInitalValue,
  setSummary: (response) =>
    set((state) => ({ ...state, summary: { ...state.summary, ...response } })),
}));
