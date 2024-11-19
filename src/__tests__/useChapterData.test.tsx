import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useChapterData } from '@/hooks/useChapterData';
import { useChapterServices } from '@/dataServices/salina/chaptersService';

// Mock dependencies
vi.mock('@/dataServices/salina/chaptersService', () => ({
  useChapterServices: vi.fn(() => ({
    getChapters: vi.fn(),
  })),
}));

vi.mock('@/zustand/stores/idiomsStore', () => ({
  useIdiomsStore: vi.fn(() => ({
    hasDataSentence: true,
  })),
}));

describe('useChapterData', () => {
  const mockGetChapters = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useChapterServices as jest.Mock).mockImplementation(() => ({
      getChapters: mockGetChapters,
    }));
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useChapterData(null));
    expect(result.current).toEqual({
      isLoading: false,
      isChapterAvailable: false,
      isChaptersTabDisabled: false,
      chaptersData: null,
    });
  });

  it('should handle successful chapter data fetch', async () => {
    const mockChapterData = {
      data: {
        chapterization_status: true,
        chapterization: [
          {
            chapter: 'Test Chapter',
            timestamp: '0.0-212.713',
          },
        ],
      },
    };

    mockGetChapters.mockResolvedValueOnce(mockChapterData);
    const { result } = renderHook(() => useChapterData('test-process-id'));

    // Wait until `isLoading` becomes `false`
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.isChapterAvailable).toBe(true);
    expect(result.current.isChaptersTabDisabled).toBe(false);
    expect(result.current.chaptersData).toEqual(mockChapterData);
  });

  it('should handle chapter data without chapterization', async () => {
    const mockChapterData = {
      data: {
        chapterization_status: false,
        chapterization: null,
      },
    };

    mockGetChapters.mockResolvedValueOnce(mockChapterData);
    const { result } = renderHook(() => useChapterData('test-process-id'));

    // Wait until `isChapterAvailable` becomes `false`
    await waitFor(() => expect(result.current.isChapterAvailable).toBe(false));

    expect(result.current.isChaptersTabDisabled).toBe(false); // Because hasDataSentence is mocked as true
  });

  it('should handle fetch error', async () => {
    mockGetChapters.mockRejectedValueOnce(new Error('Failed to fetch'));

    const { result } = renderHook(() => useChapterData('test-process-id'));

    // Wait until `isLoading` becomes `false`
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.isChapterAvailable).toBe(false);
    expect(result.current.isChaptersTabDisabled).toBe(true);
    expect(result.current.chaptersData).toBe(null);
  });
});
