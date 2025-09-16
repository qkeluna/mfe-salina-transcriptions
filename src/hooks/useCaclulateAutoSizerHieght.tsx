import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { useLocation, useSearchParams } from 'react-router-dom';

export const useCaclulateAutoSizerHieght = () => {
  const { showTimeline } = useTimelineStore(['showTimeline']);

  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();

  const makewithsalinaRoute = pathname.includes('makewithsalina');

  const calculateAutoSizerHeight = ({
    customDefaultHeight,
    customTimelineHeight,
  }: {
    customDefaultHeight?: number;
    customTimelineHeight?: number;
  }) => {
    const translationLanguageFromParams = searchParams.get(
      'translationLanguage',
    );

    if (makewithsalinaRoute) {
      return window.innerHeight - (showTimeline ? 200 : 60);
    }

    if (translationLanguageFromParams) {
      return (
        window.innerHeight - (showTimeline ? customTimelineHeight || 270 : 155)
      );
    }
    return (
      window.innerHeight - (showTimeline ? 240 : customDefaultHeight || 110)
    );
  };

  return { calculateAutoSizerHeight };
};
