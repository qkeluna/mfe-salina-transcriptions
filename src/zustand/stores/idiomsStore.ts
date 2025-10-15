import { persistVideoTranslationIDB } from '@/lib/helpers/localforagehelper';
import {
  removeDuplicateObjectBaseOnTimestamp,
  sortByTimestampStart,
} from '@/lib/helpers/stringHelpers';
import { TranscribeSentence } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

export type MenuType = 'off' | 'entities' | 'figurative language';

type IdiomsStoreType = {
  selectedMenu: MenuType;
  setSelectedMenu: (response: MenuType) => void;

  refetchApi: number | false;
  setRefetchApi: (response: number | false) => void;

  sentencesDetails: TranscribeSentence[];
  setSentencesDetails: (value: TranscribeSentence[]) => void;

  translatedSentencesDetails: TranscribeSentence[];
  setTranslatedSentencesDetails: (value: TranscribeSentence[]) => void;
  addTranslatedSentencesDetails: (
    value: TranscribeSentence[],
    save?: {
      processId: string;
      modelUsed: string;
      languageIsoCode: string;
    },
  ) => void;

  sentenceActiveKey: string;
  setSentenceActiveKey: (value: string) => void;

  isReprocessCalled: boolean;
  setIsReprocessCalled: (value: boolean) => void;

  hasDataSentence: boolean;
  setHasDataSentence: (value: boolean) => void;

  progressiveSentence: string[];
  setProgressiveSentence: (value: string[]) => void;

  isApplyModalOpen: boolean;
  setIsApplyModalOpen: (value: boolean) => void;

  callSentences: boolean;
  setCallSentences: (value: boolean) => void;

  isTyping: boolean;
  setIsTyping: (value: boolean) => void;

  isRefetchComplete: boolean;
  setIsRefetchComplete: (value: boolean) => void;
};

export const idiomsStore = create<IdiomsStoreType>((set) => ({
  selectedMenu: 'off',
  setSelectedMenu: (selected) => set({ selectedMenu: selected }),

  refetchApi: false,
  setRefetchApi: (response) => set({ refetchApi: response }),

  hasDataSentence: false,
  setHasDataSentence: (value) => set({ hasDataSentence: value }),

  sentencesDetails: [],
  setSentencesDetails: (value) => set({ sentencesDetails: value }),

  translatedSentencesDetails: [],
  setTranslatedSentencesDetails: (value) => {
    const uniqueArray = removeDuplicateObjectBaseOnTimestamp(value);
    const sortedArray = sortByTimestampStart(uniqueArray);

    set({ translatedSentencesDetails: sortedArray });
  },

  addTranslatedSentencesDetails: (value, save) =>
    set((state) => {
      const combined = [...state.translatedSentencesDetails, ...value];

      // reverse to keep the latest item then remove duplicates and reverse again to get the correct order
      const reversedData = [...combined].reverse();
      const uniqueArray =
        removeDuplicateObjectBaseOnTimestamp(reversedData).reverse();

      const sortedArray = sortByTimestampStart(uniqueArray);

      if (save) {
        persistVideoTranslationIDB(
          save.processId || '',
          `gpt-${save.modelUsed}`,
          save.languageIsoCode,
          sortedArray,
          'sentence',
        );
      }

      return {
        translatedSentencesDetails: sortedArray,
      };
    }),

  sentenceActiveKey: '',
  setSentenceActiveKey: (value) => set({ sentenceActiveKey: value }),

  isReprocessCalled: false,
  setIsReprocessCalled: (value) => set({ isReprocessCalled: value }),

  progressiveSentence: [],

  // Update the state with a new value
  setProgressiveSentence: (value) =>
    set((state) => ({
      progressiveSentence: [...state.progressiveSentence, ...value],
    })),

  isApplyModalOpen: false,
  setIsApplyModalOpen: (value) => set({ isApplyModalOpen: value }),

  callSentences: false,
  setCallSentences: (value) => set({ callSentences: value }),

  isTyping: false,
  setIsTyping: (value) => set({ isTyping: value }),

  isRefetchComplete: false,
  setIsRefetchComplete: (value) => set({ isRefetchComplete: value }),
}));

export const useIdiomsStore = createStoreWithSelectors(idiomsStore);
