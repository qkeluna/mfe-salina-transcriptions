import { useToast } from '@/components/ui/use-toast';
import { useAxios } from '@/hooks/useAxios';
import { convertSecondsToTimestamp } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { transformPayload } from '@/lib/transformPayload';
import { IChapterGetResponse } from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { ChapterItemType } from '@/zustand/stores/chapterStore';

const { GET } = useAxios();

export type ChaptersPayloadType = {
  process_id: string | undefined;
};

/**
 * Provides chapter-related services including fetching and splitting chapters.
 */
export const useChapterServices = () => {
  const { toast } = useToast();

  /**
   * Parse a timestamp string into an array of start and end timestamps.
   *
   * @param {string} timestamp - The timestamp string in the format "start-end".
   * @returns {string[]} An array containing the start and end timestamps.
   */
  const parseTimestamp = (timestamp: string): string[] => {
    const [start, end] = timestamp.split('-');
    return [start, end];
  };

  /**
   * Split a chapter string into structured chapter items.
   *
   * @param {number} index - The index of the chapter.
   * @param {string} chapter - The chapter text.
   * @param {string} timestamp - The timestamp string for the chapter.
   * @returns {ChapterItemType[]} An array of chapter items.
   */
  const splitChapters = (index: number, chapter: string, timestamp: string) => {
    const chapterItems: ChapterItemType[] = [];
    const chapterTexts = chapter
      .replace('**', '')
      .replace('**Summary:**', '')
      .replace(/\*/g, '')
      .replace('Title: ', '')
      .replace('Summary: ', '')
      .split('\n')
      .filter((line) => line.trim() !== '');

    const [timestampStart, timestampEnd] = parseTimestamp(timestamp);

    const chapterItem = {
      id: index,
      title: chapterTexts[0].trim(),
      summary: chapterTexts.slice(1).map((text) => text.trim()),
      timestamp_start: convertSecondsToTimestamp(+timestampStart),
      timestamp_end: convertSecondsToTimestamp(+timestampEnd),
      isActive: false,
    };

    chapterItems.push(chapterItem);
    return chapterItems;
  };

  /**
   * Fetch chapters based on the provided payload.
   *
   * @param {ChaptersPayloadType} payload - The payload containing the process ID.
   * @returns {Promise<IChapterGetResponse>} The response data containing chapters.
   */
  const getChapters = async (payload: ChaptersPayloadType) => {
    const parseToken = transformPayload(payload);

    const response = await GET<IChapterGetResponse>({
      url: SALINA.TRANSCRIPT.GET.CHAPTERS,
      params: {
        token: parseToken,
      },
    });

    if (!response.data) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: errorLang.tryAgain,
        duration: 4000,
      });
    }

    return response.data;
  };

  return {
    getChapters,
    splitChapters,
  };
};
