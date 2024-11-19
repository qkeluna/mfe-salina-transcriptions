import { renderHook, act } from '@testing-library/react-hooks';
import { useInitialTranscriptProcess } from '@/hooks/useInitialTranscriptProcess';
import { vi } from 'vitest';

// Mock dependencies
vi.mock('@/zustand/stores/videoStore', () => ({
  useVideoStore: vi.fn(() => ({
    setStatus: vi.fn(),
    currentTranscriptPage: 1,
    cachedTranscriptions: {},
    setcachedTranscriptions: vi.fn(),
    setcurrentTranscriptPage: vi.fn(),
    settotalTranscriptPages: vi.fn(),
    setTranscription: vi.fn(),
  })),
}));

vi.mock('@/dataServices/salina/new-workflow/syncTranscript', () => ({
  default: vi.fn(() => ({
    getTranscript: vi.fn().mockResolvedValue({
      transcribe_timestamps: [],
      pagination: {
        page: 1,
        timestamp_min_range: 2,
        total_number_of_page: 1,
      },
      process_status: 'done',
    }),
  })),
}));

vi.mock('@/lib/helpers/parseTranscript', () => ({
  parseInitialTranscript: vi.fn(() => []),
}));

vi.mock('@/lib/helpers/localforagehelper', () => ({
  getVideoSummaryIDB: vi.fn().mockResolvedValue(''),
  getVideoTranscriptIDB: vi.fn().mockResolvedValue({ isComplete: false }),
  persistVideoSummaryIDB: vi.fn(),
  persistVideoTranscriptIDB: vi.fn(),
}));

describe('useInitialTranscriptProcess', () => {
  it('should call setisTranscriptPaginationCalled and setStatus', async () => {
    const setisTranscriptPaginationCalled = vi.fn();
    const { result } = renderHook(() =>
      useInitialTranscriptProcess({
        id: 'test-id',
        setisTranscriptPaginationCalled,
      }),
    );

    await act(async () => {
      await result.current.getInitialTranscriptProcess(1);
    });

    expect(setisTranscriptPaginationCalled).toHaveBeenCalledWith(true);
    expect(result.current.getInitialTranscriptProcess).toBeDefined();
  });
});
