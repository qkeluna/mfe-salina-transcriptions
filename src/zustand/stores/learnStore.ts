import { create, StateCreator } from 'zustand';
import { ILayout } from '@/lib/typings/ILearnLayout';
import { defaultLayout } from '@/lib/static/defaultValues';
import { persist, createJSONStorage } from 'zustand/middleware';
import { IDBFactory } from '@/zustand/IndexedDBSetter';

export interface StoreState {
  layout: ILayout;
  setLayout: (value: ILayout) => void;
}

const middleWare: StateCreator<StoreState, []> = (set) => ({
  layout: defaultLayout,
  setLayout: (layout: ILayout) => set(() => ({ layout })),
});

export const useLearnLayout = create<StoreState>()(
  persist(middleWare, {
    name: 'chat-with-video',
    storage: createJSONStorage(() => IDBFactory),
  }),
);
