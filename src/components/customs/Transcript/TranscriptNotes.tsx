/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { FiPlus, FiX } from 'react-icons/fi';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import DropdownSort from '../CustomElements/DropdownSort';
import Searchbar from '../CustomElements/Searchbar';
import { Flex } from '../Wrappers';

/**
 * Render the transcript notes interface.
 * Fetch and display notes, allowing for interaction and management.
 */
const TranscriptNotes = () => {
  const [, setSearchParams] = useSearchParams();

  const { setShowNotes, isNotesClicked, setIsNotesClicked, setActiveNoteId } =
    transcribeStore([
      'setShowNotes',
      'isNotesClicked',
      'setIsNotesClicked',
      'activeNoteId',
      'setActiveNoteId',
    ]);
  const { setShowActivitySidebar, setShowPdfViewer } = useMainStore([
    'setShowActivitySidebar',
    'setShowPdfViewer',
  ]);
  const { createNote, getNotes } = useNotes();
  const { notes, setNotes } = useNotesStore();
  const { setContent } = useMakeWithAiStore();
  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');
  const isInChat = pathname.includes('chat');
  const isInMakeWithAi = pathname.includes('makewithai');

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
        sort: sortTitle || '',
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

  return (
    <div
      className={cn(
        'h-full mt-4 bg-background-main text-text-paragraph',
        (isInDocument || isInChat || isInMakeWithAi) && 'mt-0 pt-3',
      )}
    >
      {isNotesClicked ? (
        <div className="pl-4 h-[calc(100vh-100px)]">
          <div
            className="mb-4 cursor-pointer w-fit"
            onClick={() => setIsNotesClicked(false)}
          >
            <Icon.Back className="size-[1.5rem] text-icon-main" />
          </div>
          {/* TODO: Connect to ActiveNoteCard endpoint */}
          {/* <ActiveNoteCard noteid={activeNoteId} /> */}
          <div className="bg-lime-300 text-white w-full h-screen text-center flex items-center justify-center">
            Connect to ActiveNoteCard endpoint
          </div>
        </div>
      ) : (
        <div className="h-full">
          <div
            className={cn(
              'space-y-4 mb-4 w-full',
              (isInDocument || isInChat) && 'space-y-3',
            )}
          >
            <Flex className="pl-4 pr-3 items-center justify-between">
              <h1
                className={cn(
                  'font-semibold',
                  (isInDocument || isInChat) && 'text-sm',
                )}
              >
                Notes
              </h1>
              <p
                onClick={() => {
                  setShowNotes(false);
                  setSearchParams(
                    (prevParams) => {
                      prevParams.delete('sort');
                      return prevParams;
                    },
                    { replace: true },
                  );

                  if (isInChat && !isInDocument) {
                    setShowActivitySidebar(true);
                    setShowPdfViewer(false);
                  }
                }}
                className="cursor-pointer m-0 p-0"
              >
                <FiX size={24} />
              </p>
            </Flex>

            <div className="flex pl-4 pr-3 items-center justify-between w-full">
              <div className="w-full">
                <Searchbar className="w-full" />
              </div>
              <div className="items-center flex">
                <DropdownSort
                  // variant="ghost"
                  buttonClassName="w-fit border-none shadow-none hover:bg-hover-main bg-transparent text-icon-main"
                  buttonChildClass="justify-start"
                  iconClassName={cn(
                    'w-6 h-6',
                    (isInDocument || isInChat) && 'w-5 h-5',
                  )}
                  // @ts-ignore

                  // TODO: Connect to NoteSortComponent endpoint
                  // sortChildren={<NoteSortComponent />}
                  sortChildren={
                    <div className="bg-lime-300 text-white hidden">
                      Connect to NoteSortComponent endpoint
                    </div>
                  }
                  disabled={!(notes.length > 1)}
                />
                <p
                  className={`cursor-pointer m-0 p-0 ${isCreatingNewNote && 'pointer-events-none opacity-30'} hover:bg-hover-main`}
                  onClick={() => handleCreateNewNote()}
                >
                  <FiPlus size={24} />
                </p>
              </div>
            </div>
          </div>
          <div
            className={cn(
              'pl-4 pr-2 h-[calc(100vh-166px)] pb-2 scrollbar border-t border-stroke-card pt-6',
              (isInDocument || isInChat) && 'pr-4',
            )}
          >
            {/* TODO: connect to AllNotes endpoint */}
            {/* <AllNotes /> */}
            <div className="bg-lime-500 text-white w-full h-full text-center flex items-center justify-center">
              Connect to AllNotes endpoint
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TranscriptNotes;
