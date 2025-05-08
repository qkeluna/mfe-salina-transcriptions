import { useTranslatedStore } from '@/zustand/stores';

export const useResetTranslation = () => {
  const { setShowTranslatedData, showTranslatedData } = useTranslatedStore([
    'setShowTranslatedData',
    'showTranslatedData',
  ]);

  const resetTranslation = () => {
    const updatedData = showTranslatedData.map((item) => {
      return { ...item, is_reprocess: false };
    });

    console.log({ updatedData });

    setShowTranslatedData(updatedData);
  };

  return { resetTranslation };
};
