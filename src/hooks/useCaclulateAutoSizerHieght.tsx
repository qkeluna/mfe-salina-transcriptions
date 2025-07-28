import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { useSearchParams } from 'react-router-dom';

export const useCaclulateAutoSizerHieght = () => {
  const { showTimeline } = useTimelineStore(['showTimeline']);

  const [searchParams] = useSearchParams();
  const calculateAutoSizerHeight = () => {
    const translationLanguageFromParams = searchParams.get(
      'translationLanguage',
    );

    if (translationLanguageFromParams) {
      return window.innerHeight - (showTimeline ? 270 : 135);
    }
    return window.innerHeight - (showTimeline ? 240 : 110);
  };

  return { calculateAutoSizerHeight };
};
