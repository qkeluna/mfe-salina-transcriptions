/**
 * AllNotes component fetches and displays a list of notes.
 *
 * @param {Object} props - Component properties.
 * @param {boolean} [props.isPasteToNotes] - Indicates if notes are pasted.
 * @param {string} [props.contents] - The content of the notes.
 * @param {boolean} [props.isContextMenu] - Indicates if the context menu is open.
 * @param {boolean} [props.isTranslate] - Indicates if translation is enabled.
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-plusplus */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { containerVariants, slideUpVariants } from '@/lib/animations';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
import EmptySearch from '../EmptySearch/EmptySearch';
import NotesCardSkeleton from '../Skeletons/NotesCardSkeleton';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import SingleNoteCard from './SingleNoteCard';
import SingleNoteChip from './SingleNoteChip';

interface Props {
  isPasteToNotes?: boolean;
  contents?: string;
  isContextMenu?: boolean;
  isTranslate?: boolean;
  disabled?: boolean;
}

const AllNotes = ({
  isPasteToNotes,
  contents,
  isContextMenu,
  isTranslate,
  disabled,
}: Props) => {
  const { createNote, getInfiniteNotes } = useNotes();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const chatroute = pathname.includes('chats');
  const documentroute = pathname.includes('document');
  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);
  const { noteId } = useParams();
  const { setToggleView, setNotes, notes: notesStore } = useNotesStore();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query');
  // const sortQuery = searchParams.get('sort');

  const { ref, inView } = useInView();

  // State to track animation completion for each page
  const [completedAnimationPages, setCompletedAnimationPages] = useState<
    Set<number>
  >(new Set());

  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      const parsedItem = JSON.parse(item);
      return parsedItem || 'date-updated-desc';
    }
    return 'date-updated-desc';
  };

  const sortTitle = getSortTitle();

  const {
    data: infiniteNotesData,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
  } = getInfiniteNotes({
    keyName: 'all_notes',
    payload: {
      ...(searchQuery && { search: searchQuery }),
      ...(sortTitle && { sort: sortTitle }),
      sort: sortTitle || 'date-updated-desc',
      limit: 12,
    },
    isEnabled: !noteId,
  });

  const notes = infiniteNotesData?.pages.flatMap((page) => page.data) ?? [];

  // Calculate animation completion time for each page
  useEffect(() => {
    if (infiniteNotesData?.pages) {
      const timers: NodeJS.Timeout[] = [];

      infiniteNotesData.pages.forEach((page, pageIndex) => {
        const pageNotes = page.data;
        const pageNumber = pageIndex + 1;

        // Skip if this page animation is already completed
        if (completedAnimationPages.has(pageNumber)) return;

        // Calculate total animation duration for this page:
        // delayChildren (0.1) + (numberOfNotes - 1) * staggerChildren (0.08) + duration (0.42)
        const totalAnimationDuration =
          0.1 + (pageNotes.length - 1) * 0.08 + 0.42;

        const timer = setTimeout(() => {
          setCompletedAnimationPages((prev) => new Set(prev).add(pageNumber));
        }, totalAnimationDuration * 1000); // Convert to milliseconds

        timers.push(timer);
      });

      return () => {
        timers.forEach((timer) => clearTimeout(timer));
      };
    }
    return undefined;
  }, [infiniteNotesData?.pages]);

  // Reset animation state when data changes (e.g., new search, sort, etc.)
  useEffect(() => {
    setCompletedAnimationPages(new Set());
  }, [searchQuery, sortTitle]);

  // Helper function to check if previous page animation is complete
  const isPreviousPageAnimationComplete = () => {
    if (!infiniteNotesData?.pages) return false;

    const currentPageCount = infiniteNotesData.pages.length;

    // For the first page, always allow skeleton (no previous page)
    if (currentPageCount === 1) return true;

    // For subsequent pages, check if the previous page animation is complete
    const previousPageNumber = currentPageCount - 1;
    const isComplete = completedAnimationPages.has(previousPageNumber);

    return isComplete;
  };

  /**
   * Creates a new note with default content.
   */
  const handleCreateNewNote = () => {
    const payload = {
      title: '',
      content: 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };
    createNoteMutation(payload, {
      onSuccess: (res) => {
        queryClient.invalidateQueries('all_notes');
        navigate(`/notes/${res.data._id}`);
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
    if (searchQuery || sortTitle) {
      refetch();
    }
    if (!searchQuery) {
      refetch();
    }
  }, [searchQuery, sortTitle]);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage && !isLoading) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, isLoading]);

  useEffect(() => {
    if (notes.length > 0 && notesStore.length === 0) {
      setNotes(notes);
    }
  }, [notes, setNotes]);

  useEffect(() => {
    const handleRefetch = () => {
      refetch();
    };

    window.addEventListener('refetchNotes', handleRefetch);
    return () => window.removeEventListener('refetchNotes', handleRefetch);
  }, [refetch]);

  if (isLoading) {
    return (
      <div className="h-full">
        {isPasteToNotes ? (
          <div className="-mt-6 flex w-full flex-col gap-2">
            {Array.from({ length: 5 }, (_, index) => (
              <SkeletonComponent
                height={40}
                width="100%"
                key={`skeleton-${index}`}
              />
            ))}
          </div>
        ) : (
          <div
            className={cn(
              'grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4',
              (chatroute || documentroute) &&
                'grid-cols-[repeat(auto-fit,minmax(300px,1fr))]',
            )}
          >
            {Array.from({ length: 5 }, (_, index) => (
              <NotesCardSkeleton key={`skeleton-${index}`} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col gap-4">
      {notes?.length === 0 && !isLoading ? (
        <div className="flex w-full items-center justify-center p-2">
          {searchQuery ? (
            <EmptySearch
              title="No notes found"
              description={`We couldn't find any notes matching your search. Try searching by note title or content keywords, or clear your search to see all notes.`}
              icon="chat"
            />
          ) : (
            <EmptyDashboard
              create={handleCreateNewNote}
              isLoading={isCreatingNewNote}
              customMessage={{
                heading: 'No notes created',
                label: `You don’t have any notes yet, start`,
                cta: 'creating a content.',
                icon: <Icon.Note className="size-6" />,
              }}
            />
          )}
        </div>
      ) : (
        <>
          <motion.div
            className={cn(
              'grid gap-4 pb-8',
              isPasteToNotes && 'flex flex-col gap-1 pb-0',
              isPasteToNotes && disabled && 'pointer-events-none opacity-50',
            )}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* @ts-ignore */}
            {true &&
              notes.map((item, index) => (
                <motion.div
                  key={`${item}-${index}`}
                  variants={slideUpVariants}
                  layout
                >
                  {isPasteToNotes ? (
                    <SingleNoteChip
                      item={item}
                      key={item._id}
                      contents={contents}
                      isContextMenu={isContextMenu}
                      isTranslate={isTranslate}
                    />
                  ) : (
                    <SingleNoteCard
                      item={item}
                      toggle={setToggleView}
                      refetch={() => refetch()}
                      key={item._id}
                    />
                  )}
                </motion.div>
              ))}

            {hasNextPage && (
              <div ref={ref}>
                {(() => {
                  const shouldShowSkeleton =
                    isFetchingNextPage && isPreviousPageAnimationComplete();
                  return shouldShowSkeleton;
                })() && (
                  <motion.div
                    className={cn(
                      'grid grid-cols-[repeat(auto-fit,minmax(380px,1fr))] gap-4',
                      (chatroute || documentroute) &&
                        'grid-cols-[repeat(auto-fit,minmax(300px,1fr))]',
                    )}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {Array.from({ length: 4 }, (_, index) => (
                      <NotesCardSkeleton key={`skeleton-${index}`} />
                    ))}
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
};

export default AllNotes;
