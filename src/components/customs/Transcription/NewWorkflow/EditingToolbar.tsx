/* eslint-disable no-underscore-dangle */
/* eslint-disable no-nested-ternary */
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import getFileLinksService from '@/dataServices/salina/getFileLink';
import versionHistory from '@/dataServices/salina/new-workflow/versionHistory';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { cn, getTranslationService } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { motion } from 'framer-motion';
import { Redo2, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FiCheck, FiX } from 'react-icons/fi';
import { useQueryClient } from 'react-query';
import { useSearchParams } from 'react-router-dom';

interface EditingToolbarProps {
  isTranscriptEditing: boolean;
  isTranslationsEditing: boolean;
  onTranscriptEditingClose?: () => Promise<void>;
  onTranslationsEditingClose?: () => Promise<void>;
  position?: 'left' | 'right' | 'full';
  className?: string;
  isSavingEdit: boolean;
  location: 'transcript' | 'closeCaption' | 'sentence';
}

const EditingToolbar = ({
  isTranscriptEditing,
  isTranslationsEditing,
  onTranscriptEditingClose,
  onTranslationsEditingClose,
  position = 'full',
  className,
  isSavingEdit,
  location,
}: EditingToolbarProps) => {
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const queryClient = useQueryClient();
  const { getVersionHistory, getVersionHistoryTranslated } = versionHistory();

  const { handleGetVttLink } = getFileLinksService();

  const { theme } = useTheme();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguage = searchParams.get('translationLanguage');

  const { isWordCountMatch } = useTranslatedStore(['isWordCountMatch']);
  const {
    setPendingEdits,
    pendingEdits,
    setIsTranscriptEditing,
    setIsTranslationsEditing,
  } = transcribeStore([
    'setPendingEdits',
    'pendingEdits',
    'setIsTranscriptEditing',
    'setIsTranslationsEditing',
  ]);

  useKeyboardShortcuts();

  const [editHistory, setEditHistory] = useState<Record<string, any[]>[]>([]);
  const [historyPosition, setHistoryPosition] = useState(-1);
  const [lastEditedParagraphId, setLastEditedParagraphId] = useState<
    string | null
  >(null);

  const resetEditing = (exit?: boolean) => {
    if (exit) {
      setIsTranscriptEditing(false);
      setIsTranslationsEditing(false);
    }

    setPendingEdits({});
    setEditHistory([]);
    setHistoryPosition(-1);
    setLastEditedParagraphId(null);
    resetReactVirtualized();
  };

  const shouldShowToolbar = isTranscriptEditing || isTranslationsEditing;
  if (!shouldShowToolbar) return null;

  const handleClose = isTranscriptEditing
    ? onTranscriptEditingClose
    : onTranslationsEditingClose;

  const positionClass =
    position === 'full'
      ? 'w-full'
      : position === 'left'
        ? 'w-1/2 left-0'
        : 'w-1/2 right-0';

  const editingMode = isTranscriptEditing ? 'transcript' : 'translation';

  const getEditableElement = (paragraphId: string) => {
    if (location === 'transcript') {
      return document.getElementById(
        `editable-transcript${isTranslationsEditing ? '-translated' : ''}-${paragraphId}`,
      );
    }

    if (location === 'closeCaption') {
      return document.getElementById(
        `editable-closeCaption${isTranslationsEditing ? '-translated' : ''}-${paragraphId}`,
      );
    }

    if (location === 'sentence') {
      return document.getElementById(`editable-sentence-${paragraphId}`);
    }

    return null;
  };

  // Check if undo or redo is possible
  const canUndo = () => historyPosition > 0;
  const canRedo = () => historyPosition < editHistory.length - 1;

  const placeCursorAtEnd = (element: HTMLElement) => {
    element.focus();
    const range = document.createRange();
    const selection = window.getSelection();
    range.selectNodeContents(element);
    range.collapse(false);
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  // Go back one step in history to apply undo
  const handleUndo = () => {
    if (!canUndo()) return;

    document.dispatchEvent(new CustomEvent('undoEdit'));

    const newPosition = historyPosition - 1;
    const previousState = editHistory[newPosition];

    setPendingEdits(previousState);
    setHistoryPosition(newPosition);
    resetReactVirtualized();

    // Find the paragraph that changed for focusing
    const paragraphIds = Object.keys(previousState);
    if (paragraphIds.length > 0) {
      const lastEdited = paragraphIds.reduce((a, b) =>
        (previousState[a]?.length || 0) > (previousState[b]?.length || 0)
          ? a
          : b,
      );
      setLastEditedParagraphId(lastEdited);

      setTimeout(() => {
        const editableElement = getEditableElement(lastEdited);
        if (editableElement && previousState[lastEdited]?.length > 0) {
          const lastEdit =
            previousState[lastEdited][previousState[lastEdited].length - 1];

          if (lastEdit && lastEdit.htmlContent) {
            editableElement.innerHTML = lastEdit.htmlContent;
            placeCursorAtEnd(editableElement);
          }
        }
      }, 0);
    }
  };

  // Go forward one step in history to apply redo
  const handleRedo = () => {
    if (!canRedo()) return;

    document.dispatchEvent(new CustomEvent('redoEdit'));

    const newPosition = historyPosition + 1;
    const nextState = editHistory[newPosition];

    setPendingEdits(nextState);
    setHistoryPosition(newPosition);
    resetReactVirtualized();

    const paragraphIds = Object.keys(nextState);
    if (paragraphIds.length > 0) {
      const lastEdited = paragraphIds.reduce((a, b) =>
        (nextState[a]?.length || 0) > (nextState[b]?.length || 0) ? a : b,
      );
      setLastEditedParagraphId(lastEdited);

      setTimeout(() => {
        const editableElement = getEditableElement(lastEdited);
        if (editableElement && nextState[lastEdited]?.length > 0) {
          const lastEdit =
            nextState[lastEdited][nextState[lastEdited].length - 1];

          if (lastEdit && lastEdit.htmlContent) {
            editableElement.innerHTML = lastEdit.htmlContent;
            placeCursorAtEnd(editableElement);
          }
        }
      }, 0);
    }
  };

  // Initialize history when pendingEdits changes
  useEffect(() => {
    const paragraphIds = Object.keys(pendingEdits);
    if (paragraphIds.length > 0) {
      // Find the last edited paragraph
      const newLastEdited = paragraphIds.reduce((a, b) =>
        (pendingEdits[a]?.length || 0) > (pendingEdits[b]?.length || 0) ? a : b,
      );

      if (
        historyPosition === editHistory.length - 1 ||
        historyPosition === -1
      ) {
        const newHistoryEntry = JSON.parse(JSON.stringify(pendingEdits));

        if (historyPosition === -1 && editHistory.length === 0) {
          setEditHistory([{}, newHistoryEntry]);
          setHistoryPosition(1);
        } else {
          setEditHistory((prev) => [
            ...prev.slice(0, historyPosition + 1),
            newHistoryEntry,
          ]);
          setHistoryPosition((prev) => prev + 1);
        }

        setLastEditedParagraphId(newLastEdited);
      }
    }
  }, [pendingEdits]);

  // Focus on the last edited paragraph whenever it changes
  useEffect(() => {
    if (
      lastEditedParagraphId &&
      pendingEdits[lastEditedParagraphId]?.length > 0
    ) {
      const editableElement = getEditableElement(lastEditedParagraphId);
      if (editableElement) {
        const lastEdit =
          pendingEdits[lastEditedParagraphId][
            pendingEdits[lastEditedParagraphId].length - 1
          ];

        if (lastEdit && lastEdit.htmlContent) {
          editableElement.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });

          if (historyPosition > 0) {
            setTimeout(() => {
              placeCursorAtEnd(editableElement);
            }, 100);
          }
        }
      }
    }
  }, [lastEditedParagraphId, pendingEdits]);

  useEffect(() => {
    return () => {
      setEditHistory([]);
      setHistoryPosition(-1);
    };
  }, []);

  // Handle undo and redo using keyboard shortcuts
  useEffect(() => {
    const undoHandler = () => {
      if (canUndo()) {
        handleUndo();
      }
    };

    const redoHandler = () => {
      if (canRedo()) {
        handleRedo();
      }
    };

    document.addEventListener('app:undo', undoHandler);
    document.addEventListener('app:redo', redoHandler);

    return () => {
      document.removeEventListener('app:undo', undoHandler);
      document.removeEventListener('app:redo', redoHandler);
    };
  }, [handleUndo, handleRedo, canUndo, canRedo]);

  return (
    <motion.div
      className={cn('px-4', positionClass, className)}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      data-editing-toolbar={editingMode}
    >
      <div
        className={cn(
          'flex w-full items-center justify-between rounded-md bg-background-main',
          isTranslationsEditing && 'bg-background-translated',
        )}
      >
        <div className="flex items-center gap-4">
          <Redo2
            className={cn(
              'h-5 w-5 rotate-180 transform cursor-pointer text-icon-main',
              !canUndo() && 'pointer-events-none opacity-50',
            )}
            onClick={handleUndo}
          />
          <Undo2
            className={cn(
              'h-5 w-5 rotate-180 transform cursor-pointer text-icon-main',
              !canRedo() && 'pointer-events-none opacity-50',
            )}
            onClick={handleRedo}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'select-none bg-nav-main p-[6px] text-sm text-icon-main hover:bg-nav-main/65 hover:text-icon-main',
              theme === 'light' && 'hover:bg-hover-dropdown',
            )}
            icon={<FiX className="cursor-pointer" size={16} />}
            disabled={isSavingEdit}
            onClick={() => resetEditing(true)}
          >
            Cancel
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="h-fit select-none bg-icon-main p-[6px] text-sm text-input-field hover:bg-icon-main/65 hover:text-input-field disabled:opacity-75"
            icon={<FiCheck size={16} />}
            loading={isSavingEdit}
            disabled={isSavingEdit || Object.keys(pendingEdits).length === 0}
            onClick={async () => {
              if (handleClose) {
                await handleClose();

                // refetch subtitles
                handleGetVttLink({
                  process_id: processId || '',
                  ...(translationLanguage && {
                    target_language: translationLanguage,
                  }),
                });

                if (isTranscriptEditing) {
                  await queryClient.invalidateQueries({
                    queryKey: ['version-history'],
                  });
                  await queryClient.prefetchQuery(
                    ['version-history'],
                    async () => {
                      const response = await getVersionHistory({
                        process_id: processId || '',
                      });
                      return response.data;
                    },
                  );
                }

                if (isTranslationsEditing) {
                  const modelUsedPayload =
                    getTranslationService(isWordCountMatch);

                  await queryClient.invalidateQueries({
                    queryKey: ['version-history-translated'],
                  });
                  await queryClient.prefetchQuery(
                    ['version-history-translated'],
                    async () => {
                      const response = await getVersionHistoryTranslated({
                        process_id: processId || '',
                        model_used: getTranslationService(isWordCountMatch),
                        language: translationLanguage || '',
                      });
                      return response.data;
                    },
                  );

                  handleGetVttLink({
                    process_id: processId || '',
                    ...(translationLanguage && {
                      target_language: translationLanguage,
                    }),
                    ...(modelUsedPayload && {
                      translation_model: modelUsedPayload,
                    }),
                  });
                }
              }

              resetEditing();
            }}
          >
            Done
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default EditingToolbar;
