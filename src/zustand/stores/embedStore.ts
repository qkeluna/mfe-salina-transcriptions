/* eslint-disable import/no-cycle */

import { create } from 'zustand';

export interface EmbedStoreProps {
  tab: 'result' | 'history';
  setTab: (tab: 'result' | 'history') => void;

  isFetchingData: boolean;
  setIsFetchingData: (setBoolean: boolean) => void;
}

export const EmbedStore = create<EmbedStoreProps>()((set) => {
  return {
    tab: 'result',
    setTab: (selectedTab) => set({ tab: selectedTab }),

    isFetchingData: true,
    setIsFetchingData: (response) => set({ isFetchingData: response }),
  };
});
