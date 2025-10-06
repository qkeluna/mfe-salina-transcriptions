/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { ArrowUpWideNarrow } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import DropdownSort from '../CustomElements/DropdownSort';
import Searchbar from '../CustomElements/Searchbar';
import ActiveNoteCard from '../Notes/ActiveNoteCard';
import AllNotes from '../Notes/AllNotes';
import NoteSortComponent from '../Notes/NoteSortComponent';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

/**
 * Render the transcript notes interface.
 * Fetch and display notes, allowing for interaction and management.
 */
const TranscriptNotes = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  const { isNotesClicked, setIsNotesClicked, activeNoteId, setActiveNoteId } =
    transcribeStore([
      'setShowNotes',
      'isNotesClicked',
      'setIsNotesClicked',
      'activeNoteId',
      'setActiveNoteId',
    ]);
  const { createNote, getNotes } = useNotes();
  const { setNotes } = useNotesStore();
  const { setContent } = useMakeWithAiStore();
  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');
  const isInChat = pathname.includes('chat');
  const isInTranscriptions = pathname.includes('transcriptions');

  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);
  const { mutateAsync: getNotesMutation } = useMutation(getNotes);

  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      return JSON.parse(item);
    }
    return null;
  };

  const sortTitle = getSortTitle();

  const handleFetchNotes = async () => {
    getNotesMutation(
      {
        sort: sortTitle || 'date-created-desc',
      },
      {
        onSuccess: (res) => {
          setNotes(res.data);
        },
      },
    );
  };

  const handleCreateNewNote = () => {
    setContent('');
    const payload = {
      title: '',
      content: 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };
    createNoteMutation(payload, {
      onSuccess: async (res) => {
        await handleFetchNotes();
        setActiveNoteId(res.data._id);
        setIsNotesClicked(true);

        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'New note successfully created!',
        });
      },
      onError: () => {
        toast({
          variant: 'destructive',
          title: toastLang.success,
          description: 'Something went wrong',
        });
      },
    });
  };

  useEffect(() => {
    const handleProcessingChange = (e: any) => {
      setIsProcessing(e.detail.isProcessing);
    };

    window.addEventListener('noteProcessingChange', handleProcessingChange);
    return () => {
      window.removeEventListener(
        'noteProcessingChange',
        handleProcessingChange,
      );
    };
  }, []);

  return (
    <div
      className={cn(
        'mt-4 h-full bg-background-main text-text-paragraph',
        (isInDocument || isInChat || isInTranscriptions) &&
          'relative mt-0 rounded-lg rounded-t-none pt-6',
        isNotesClicked && 'pt-0',
      )}
    >
      {isNotesClicked ? (
        <div className="flex h-full flex-col gap-4">
          <TooltipWrapper
            side="right"
            content={isProcessing ? 'Note is Saving...' : 'Back'}
          >
            <Button
              variant="ghost"
              className={cn(
                'm-1 w-fit hover:bg-hover-main',
                isProcessing ? 'opacity-50' : 'cursor-pointer',
              )}
              onClick={() => !isProcessing && setIsNotesClicked(false)}
            >
              <Icon.Back className="size-4 text-icon-main" />
            </Button>
          </TooltipWrapper>
          <div className="min-h-0 flex-1 pl-4">
            <ActiveNoteCard noteid={activeNoteId} />
          </div>
        </div>
      ) : (
        <div className="h-full">
          <div className="mb-4 w-full space-y-3">
            <div className="flex w-full items-center justify-between gap-2 px-6">
              <div className="w-full">
                <Searchbar className="w-full" />
              </div>
              <div className="flex items-center">
                <TooltipWrapper side="bottom" content="New Note">
                  <div className="rounded-md p-2 hover:bg-hover-main">
                    <p
                      className={cn(
                        'm-0 cursor-pointer p-0',
                        isCreatingNewNote && 'pointer-events-none opacity-30',
                      )}
                      onClick={() => handleCreateNewNote()}
                    >
                      <FiPlus size={20} />
                    </p>
                  </div>
                </TooltipWrapper>

                <DropdownSort
                  buttonClassName="w-fit border-none shadow-none hover:bg-hover-main hover:text-text-main bg-transparent text-icon-main p-2"
                  buttonChildClass="justify-start"
                  iconClassName={cn(
                    'w-6 h-6',
                    (isInDocument || isInChat) && 'w-5 h-5',
                  )}
                  icon={<ArrowUpWideNarrow className="size-5 text-icon-main" />}
                  // @ts-ignore
                  sortChildren={<NoteSortComponent />}
                />
              </div>
            </div>
          </div>
          <div className="scrollbar h-[calc(100vh-180px)] border-t border-stroke-card px-6 pb-2 pt-6">
            <AllNotes />
          </div>
        </div>
      )}
    </div>
  );
};

export default TranscriptNotes;
