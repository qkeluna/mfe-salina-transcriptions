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

interface EditingToolbarProps {
  isTranscriptEditing: boolean;
  isTranslationsEditing: boolean;
  onTranscriptEditingClose?: () => void;
  onTranslationsEditingClose?: () => void;
  position?: 'left' | 'right' | 'full';
  className?: string;
  isSavingEdit: boolean;
}

const EditingToolbar = ({
  isTranscriptEditing,
  isTranslationsEditing,
  onTranscriptEditingClose,
  onTranslationsEditingClose,
  position = 'full',
  className,
  isSavingEdit,
}: EditingToolbarProps) => {
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { setIsTranscriptEditing, setIsTranslationsEditing, setPendingEdits } =
    transcribeStore([
      'setIsTranscriptEditing',
      'setIsTranslationsEditing',
      'setPendingEdits',
    ]);

  const resetEditing = () => {
    setIsTranscriptEditing(false);
    setIsTranslationsEditing(false);
    setPendingEdits({});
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
          <Redo2 className="w-5 h-5 text-icon-main transform rotate-180 cursor-pointer pointer-events-none opacity-50" />
          <Undo2 className="w-5 h-5 text-icon-main transform rotate-180 cursor-pointer pointer-events-none opacity-50" />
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
                className="bg-transparent hover:bg-transparent p-0 h-fit"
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
