/* eslint-disable no-underscore-dangle */
/* eslint-disable no-nested-ternary */
import { FiCheck, FiX } from 'react-icons/fi';
import { Redo2, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { Button } from '@/components/ui';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useState } from 'react';

interface EditingToolbarProps {
  isTranscriptEditing: boolean;
  isTranslationsEditing: boolean;
  onTranscriptEditingClose?: () => void;
  onTranslationsEditingClose?: () => void;
  position?: 'left' | 'right' | 'full';
  className?: string;
  isSavingEdit: boolean;
  location: 'transcript' | 'closeCaption';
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
  const {
    setIsTranscriptEditing,
    setIsTranslationsEditing,
    setPendingEdits,
    pendingEdits,
  } = transcribeStore([
    'setIsTranscriptEditing',
    'setIsTranslationsEditing',
    'setPendingEdits',
    'pendingEdits',
  ]);

  // Keep a history of removed edits for redo operations
  const [redoHistory, setRedoHistory] = useState<Record<string, any[]>>({});

  const resetEditing = () => {
    setIsTranscriptEditing(false);
    setIsTranslationsEditing(false);
    setPendingEdits({});
    setRedoHistory({});
    resetReactVirtualized?.();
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
      return document.getElementById(`editable-transcript-${paragraphId}`);
    }

    if (location === 'closeCaption') {
      return document.getElementById(`editable-closeCaption-${paragraphId}`);
    }

    return null;
  };

  // Find the most recently edited paragraph
  const getLastEditedParagraphId = () => {
    const paragraphIds = Object.keys(pendingEdits);
    if (paragraphIds.length === 0) return null;

    return paragraphIds.reduce((a, b) =>
      (pendingEdits[a]?.length || 0) > (pendingEdits[b]?.length || 0) ? a : b,
    );
  };

  const handleUndo = () => {
    const paragraphId = getLastEditedParagraphId();
    if (!paragraphId) return;

    const edits = pendingEdits[paragraphId];
    if (!edits || edits.length <= 1) return;

    const newPendingEdits = { ...pendingEdits };

    const lastEdit = edits[edits.length - 1];
    newPendingEdits[paragraphId] = edits.slice(0, -1);

    const newRedoHistory = { ...redoHistory };
    if (!newRedoHistory[paragraphId]) {
      newRedoHistory[paragraphId] = [];
    }
    newRedoHistory[paragraphId] = [...newRedoHistory[paragraphId], lastEdit];

    setPendingEdits(newPendingEdits);
    setRedoHistory(newRedoHistory);

    const editableElement = getEditableElement(paragraphId);

    if (editableElement && newPendingEdits[paragraphId]?.length > 0) {
      const previousEdit =
        newPendingEdits[paragraphId][newPendingEdits[paragraphId].length - 1];

      if (previousEdit && previousEdit.htmlContent) {
        editableElement.innerHTML = previousEdit.htmlContent;

        editableElement.focus();

        // Place cursor at the end
        const range = document.createRange();
        const selection = window.getSelection();
        range.selectNodeContents(editableElement);
        range.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  };

  const handleRedo = () => {
    const paragraphId = getLastEditedParagraphId();
    if (!paragraphId) return;

    const redoEdits = redoHistory[paragraphId];
    if (!redoEdits || redoEdits.length === 0) return;

    const newPendingEdits = { ...pendingEdits };
    const editToRedo = redoEdits[redoEdits.length - 1];

    if (!newPendingEdits[paragraphId]) {
      newPendingEdits[paragraphId] = [];
    }
    newPendingEdits[paragraphId] = [
      ...newPendingEdits[paragraphId],
      editToRedo,
    ];

    const newRedoHistory = { ...redoHistory };
    newRedoHistory[paragraphId] = redoEdits.slice(0, -1);

    setPendingEdits(newPendingEdits);
    setRedoHistory(newRedoHistory);

    const editableElement = getEditableElement(paragraphId);

    if (editableElement) {
      if (editToRedo && editToRedo.htmlContent) {
        editableElement.innerHTML = editToRedo.htmlContent;

        editableElement.focus();

        const range = document.createRange();
        const selection = window.getSelection();
        range.selectNodeContents(editableElement);
        range.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  };

  // Check if undo or redo is possible
  const canUndo = () => {
    const paragraphId = getLastEditedParagraphId();
    if (!paragraphId) return false;
    return (pendingEdits[paragraphId]?.length || 0) > 1;
  };

  const canRedo = () => {
    const paragraphId = getLastEditedParagraphId();
    if (!paragraphId) return false;
    return (redoHistory[paragraphId]?.length || 0) > 0;
  };

  useEffect(() => {
    return () => {
      setRedoHistory({});
    };
  }, []);

  return (
    <motion.div
      className={cn(
        'absolute bottom-0 z-[9999] px-4',
        positionClass,
        className,
      )}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      data-editing-toolbar={editingMode}
    >
      <div className="bg-background-main border border-stroke-card shadow-md rounded-md w-full p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Redo2
            className={cn(
              'w-5 h-5 text-icon-main transform rotate-180 cursor-pointer',
              !canUndo() && 'pointer-events-none opacity-50',
            )}
            onClick={handleUndo}
          />
          <Undo2
            className={cn(
              'w-5 h-5 text-icon-main transform rotate-180 cursor-pointer',
              !canRedo() && 'pointer-events-none opacity-50',
            )}
            onClick={handleRedo}
          />
        </div>

        <div className="flex items-center gap-1">
          <HoverCard>
            <HoverCardTrigger
              className="cursor-pointer hover:bg-[#F7D6D3] hover:stroke-[#D93025] rounded-md p-2"
              onClick={resetEditing}
            >
              <Button
                variant="ghost"
                size="sm"
                className="bg-transparent hover:bg-transparent p-0 h-fit"
                icon={
                  <FiX className="text-icon-main cursor-pointer" size={16} />
                }
                disabled={isSavingEdit}
              />
            </HoverCardTrigger>
            <HoverCardContent className="w-fit text-xs text-text-paragraph">
              Quit editing?
            </HoverCardContent>
          </HoverCard>
          <HoverCard>
            <HoverCardTrigger
              className="flex items-center gap-2 cursor-pointer hover:bg-[#DEFFEB] hover:stroke-[#32D291] rounded-md p-2"
              onClick={() => {
                handleClose?.();
                resetReactVirtualized?.();
              }}
            >
              <Button
                variant="ghost"
                size="sm"
                className="bg-transparent hover:bg-transparent p-0 h-fit select-none"
                icon={<FiCheck className="text-icon-main" size={16} />}
                loading={isSavingEdit}
                disabled={isSavingEdit}
              >
                <p className="text-text-paragraph text-sm">Done</p>
              </Button>
            </HoverCardTrigger>
            <HoverCardContent className="w-fit text-xs text-text-paragraph">
              Finished editing?
            </HoverCardContent>
          </HoverCard>
        </div>
      </div>
    </motion.div>
  );
};

export default EditingToolbar;
