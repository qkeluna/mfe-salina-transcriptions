import { transcribeStore } from '@/zustand/stores/transcribeStore';

const useResetEdits = () => {
  const {
    setIsTranscriptEditing,
    setIsSavingEdits,
    setPendingEdits,
    setIsTranslationsEditing,
  } = transcribeStore([
    'setIsTranscriptEditing',
    'setIsSavingEdits',
    'setPendingEdits',
    'setIsTranslationsEditing',
  ]);

  const resetEdits = () => {
    setIsSavingEdits(false);
    setPendingEdits({});
    setIsTranscriptEditing(false);
    setIsTranslationsEditing(false);
  };

  return { resetEdits };
};

export default useResetEdits;
