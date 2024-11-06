import React from 'react';
import { CellMeasurerCache, List } from 'react-virtualized';
import { create, StateCreator } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

type ReactVirtualizedStoreState = {
  cache: CellMeasurerCache;

  listRef: React.RefObject<List>;
};

const middleWare: StateCreator<ReactVirtualizedStoreState> = () => ({
  cache: new CellMeasurerCache({
    fixedWidth: true,
    defaultHeight: 200,
  }),

  listRef: React.createRef<List>(),
});

const reactVirtualizedStore = create<ReactVirtualizedStoreState>()(middleWare);

export const useReactVirtualizedStore = createStoreWithSelectors(
  reactVirtualizedStore,
);
