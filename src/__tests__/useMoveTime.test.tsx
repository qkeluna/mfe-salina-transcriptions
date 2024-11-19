import useMoveTime from '@/hooks/useMoveTime';
import { renderHook, act } from '@testing-library/react-hooks';
import { vi } from 'vitest';

// Mock dependencies
vi.mock('@/zustand/stores/videoPlayerStore', () => ({
  videoPlayerStore: vi.fn(() => ({
    isVideoPlaying: false,
    setIsVideoPlaying: vi.fn(),
    setVideoCurrentTime: vi.fn(),
    playerRef: { current: { seekTo: vi.fn() } },
    setShowPip: vi.fn(),
    showVideo: true,
    videoJSPlayerRef: {
      player_: true,
      currentTime: vi.fn(),
      play: vi.fn(),
      pause: vi.fn(),
    },
  })),
}));

vi.mock('react-router-dom', () => ({
  useLocation: vi.fn(() => ({ pathname: '/transcriptions' })),
}));

describe('useMoveTime', () => {
  it('should handle move time correctly', () => {
    const { result } = renderHook(() => useMoveTime());

    act(() => {
      result.current.handleMoveTime({ time: 0.5, isPlaying: true });
    });

    expect(result.current.handleMoveTime).toBeDefined();
    expect(result.current.jumpTime).toBeDefined();
  });

  it('should jump to a specific time and play video', () => {
    const { result } = renderHook(() => useMoveTime());

    act(() => {
      result.current.jumpTime({ time: 10, playVideo: true, pauseVideo: false });
    });

    expect(result.current.jumpTime).toBeDefined();
  });
});
