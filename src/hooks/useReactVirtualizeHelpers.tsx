import { useReactVirtualizedStore } from '@/zustand/stores/reactVirtualizedStore';

/**
 * Provides helper functions for managing React Virtualized components.
 *
 * @returns {Object} An object containing the resetReactVirtualized function.
 */
export const useReactVirtualizeHelpers = () => {
  const { cache, listRef } = useReactVirtualizedStore(['cache', 'listRef']);

  /**
   * Resets the React Virtualized cache and recomputes row heights.
   */
  const resetReactVirtualized = ({
    rowIndex,
  }: {
    rowIndex?: number;
  } = {}) => {
    setTimeout(() => {
      cache.clearAll();
      if (listRef.current) {
        listRef.current.recomputeRowHeights(rowIndex);
      }
    }, 100);
  };

  return { resetReactVirtualized };
};
