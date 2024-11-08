import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';

export const useReactVirtualizeHelpers = () => {
  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);

  const resetReactVirtualized = () => {
    cache.clearAll();
    if (listRef.current) {
      listRef.current.recomputeRowHeights();
    }
  };

  return { resetReactVirtualized };
};
