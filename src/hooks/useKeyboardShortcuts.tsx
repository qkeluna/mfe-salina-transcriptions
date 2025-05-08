import { useCallback, useEffect } from 'react';
import { transcribeStore } from '@/zustand/stores/transcribeStore';

/**
 * This hook handles keyboard shortcuts for undo and redo actions in the transcript and translations editing modes.
 * It listens for keydown events and triggers custom events when Ctrl+Z (Undo) or Ctrl+Y (Redo) is detected.
 * The events are used to update the editing toolbar accordingly.
 */
export const useKeyboardShortcuts = () => {
  const { isTranscriptEditing, isTranslationsEditing } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!isTranscriptEditing && !isTranslationsEditing) return;

      const { activeElement } = document;
      if (
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement ||
        activeElement?.getAttribute('contenteditable') === 'true'
      ) {
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key === 'z') {
        event.preventDefault();
        document.dispatchEvent(new CustomEvent('app:undo'));
      }

      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key === 'y' || (event.shiftKey && event.key === 'z'))
      ) {
        event.preventDefault();
        document.dispatchEvent(new CustomEvent('app:redo'));
      }
    },
    [isTranscriptEditing, isTranslationsEditing],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};
