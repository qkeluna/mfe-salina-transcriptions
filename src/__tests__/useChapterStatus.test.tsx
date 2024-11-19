import { renderHook } from '@testing-library/react-hooks';
import { describe, it, expect } from 'vitest';
import { useChapterStatus } from '@/hooks/useChapterStatus';
import { ChapterItemType } from '@/zustand/stores/chapterStore';

describe('useChapterStatus', () => {
  const mockChapters: ChapterItemType[] = [
    {
      id: 1,
      title: 'Chapter 1',
      timestamp_start: '00:00:00.000',
      timestamp_end: '00:01:00.000',
      summary: ['Content 1'],
      isActive: false,
    },
    {
      id: 2,
      title: 'Chapter 2',
      timestamp_start: '00:01:00.000',
      timestamp_end: '00:02:00.000',
      summary: ['Content 2'],
      isActive: true,
    },
  ];

  it('should return false for isInCurrentChapter when no active chapter', () => {
    const { result } = renderHook(() =>
      useChapterStatus('00:00:30.000', '00:00:45.000', mockChapters, null),
    );

    expect(result.current.isInCurrentChapter).toBe(false);
  });

  it('should correctly identify if timestamp is within active chapter', () => {
    const activeChapter = mockChapters[0];
    const { result } = renderHook(() =>
      useChapterStatus(
        '00:00:30.000',
        '00:00:45.000',
        mockChapters,
        activeChapter,
      ),
    );

    expect(result.current.isInCurrentChapter).toBe(true);
  });

  it('should correctly identify if timestamp is outside active chapter', () => {
    const activeChapter = mockChapters[0];
    const { result } = renderHook(() =>
      useChapterStatus(
        '00:01:30.000',
        '00:01:45.000',
        mockChapters,
        activeChapter,
      ),
    );

    expect(result.current.isInCurrentChapter).toBe(false);
  });

  it('should return correct chapter index when timestamp matches chapter start', () => {
    const { result } = renderHook(() =>
      useChapterStatus(
        '00:01:00.000', // Start of Chapter 2
        '00:01:15.000',
        mockChapters,
        null,
      ),
    );

    expect(result.current.currentChapterIndex).toBe(2);
  });

  it("should return null for chapter index when timestamp doesn't match any chapter start", () => {
    const { result } = renderHook(() =>
      useChapterStatus('00:00:30.000', '00:00:45.000', mockChapters, null),
    );

    expect(result.current.currentChapterIndex).toBe(null);
  });
});
