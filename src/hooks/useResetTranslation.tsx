import { useTranslatedStore } from '@/zustand/stores/translateStore';

export const useResetTranslation = () => {
  const { setShowTranslatedData, showTranslatedData } = useTranslatedStore([
    'setShowTranslatedData',
    'showTranslatedData',
  ]);

  const resetTranslation = () => {
    const updatedData = showTranslatedData.map((item) => {
      return { ...item, is_reprocess: false };
    });

    setShowTranslatedData(updatedData);
  };

  return { resetTranslation };
};
