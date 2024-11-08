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

export const useChapterServices = () => {
  const { toast } = useToast();

  const parseTimestamp = (timestamp: string): string[] => {
    const [start, end] = timestamp.split('-');
    return [start, end];
  };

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

  // const generateChapters = async (payload: ChaptersPayloadType) => {
  //   const response = await POST<IChapterPostResponse>({
  //     url: BEBOT.UTILS.CHAPTERS,
  //     data: {
  //       transcribed_id: payload.process_id,
  //     },
  //     headers: {
  //       Accept: 'application/json',
  //       'Content-Type': 'application/json',
  //     },
  //   });

  //   if (!response.data) {
  //     throw new Error('No data returned from generateChapters');
  //   }

  //   return response.data;
  // };

  return {
    getChapters,
    splitChapters,
  };
};
