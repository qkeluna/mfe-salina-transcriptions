import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { useLocation, useSearchParams } from 'react-router-dom';

export const useCaclulateAutoSizerHieght = () => {
  const { showTimeline } = useTimelineStore(['showTimeline']);

  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();

  const makewithsalinaRoute = pathname.includes('makewithsalina');

  const calculateAutoSizerHeight = () => {
    const translationLanguageFromParams = searchParams.get(
      'translationLanguage',
    );

    if (makewithsalinaRoute) {
      return window.innerHeight - (showTimeline ? 200 : 60);
    }

    if (translationLanguageFromParams) {
      return window.innerHeight - (showTimeline ? 270 : 135);
    }
    return window.innerHeight - (showTimeline ? 240 : 110);
  };

  return { calculateAutoSizerHeight };
};
