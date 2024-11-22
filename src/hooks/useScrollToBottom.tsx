/**
 * Scrolls the specified container to the bottom smoothly.
 *
 * @param {React.RefObject<HTMLElement>} containerRef - A reference to the container element to scroll.
 */
export const useScrollToBottom = () => {
  const scrollToBottom = (containerRef: any) => {
    if (!containerRef.current) return;
    const { scrollHeight, clientHeight } = containerRef.current;
    containerRef.current.scrollTo({
      top: scrollHeight - clientHeight,
      behavior: 'smooth',
    });
  };

  return scrollToBottom;
};
