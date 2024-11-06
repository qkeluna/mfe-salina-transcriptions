// useIdleTimeout.test.js
import { renderHook } from '@testing-library/react-hooks';
import { it, describe, expect, vi } from 'vitest';
import useIdleTimeout from '@/hooks/useIdleTimeout';

describe('useIdleTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should call onTimeout after idleTimeoutDuration', () => {
    const onTimeout = vi.fn();
    const idleTimeoutDuration = 5000; // 5 seconds

    renderHook(() => useIdleTimeout(idleTimeoutDuration, onTimeout));

    // Fast-forward until all timers have been executed
    vi.advanceTimersByTime(idleTimeoutDuration);

    expect(onTimeout).toHaveBeenCalled();
  });

  it('should reset timer on user activity', () => {
    const onTimeout = vi.fn();
    const idleTimeoutDuration = 5000; // 5 seconds

    renderHook(() => useIdleTimeout(idleTimeoutDuration, onTimeout));

    // Fast-forward 4 seconds
    vi.advanceTimersByTime(4000);

    // Simulate user activity
    document.dispatchEvent(new Event('mouseup'));

    // Fast-forward another 4 seconds
    vi.advanceTimersByTime(4000);

    // onTimeout should not have been called yet
    expect(onTimeout).not.toHaveBeenCalled();

    // Fast-forward 1 more second (total 5 seconds from last user activity)
    vi.advanceTimersByTime(1000);

    expect(onTimeout).toHaveBeenCalled();
  });

  it('should clear timer on unmount', () => {
    const onTimeout = vi.fn();
    const idleTimeoutDuration = 5000; // 5 seconds

    const { unmount } = renderHook(() =>
      useIdleTimeout(idleTimeoutDuration, onTimeout),
    );

    // Fast-forward 3 seconds
    vi.advanceTimersByTime(3000);

    // Unmount the hook
    unmount();

    // Fast-forward another 3 seconds
    vi.advanceTimersByTime(3000);

    // onTimeout should not have been called
    expect(onTimeout).not.toHaveBeenCalled();
  });
});
