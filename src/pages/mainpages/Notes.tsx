/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
// import DropdownSort from '@/components/customs/Agents/DropdownSort/DropdownSort';
// import FilesSortComponent from '@/components/customs/MyFiles/FilesSortComponent';
import Searchbar from '@/components/customs/MyFiles/Searchbar';
import ActiveNoteCard from '@/components/customs/Notes/ActiveNoteCard';
// import SingleNoteCard from '@/components/customs/Notes/SingleNoteCard';
// import { useNotes } from '@/dataServices/salina/getNotes';
import { useNotesStore } from '@/zustand/stores/notesStore';
// import { Avatar } from '@/components/ui/avatar';
// import { useEffect } from 'react';
// import { useMutation } from 'react-query';
// import { CgFileDocument } from 'react-icons/cg';
// import NotesCardSkeleton from '@/components/customs/Skeletons/NotesCardSkeleton';

import { ArrowDownHalfTriangle } from '@/assets/icons';
import CreateUpdateFolder from '@/components/customs/MyFiles/CreateUpdateFolder';
import { Button } from '@/components/ui';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
// import { MdOutlineStickyNote2 } from 'react-icons/md';
import Note from '@/assets/icons/Note';
import DropdownSort from '@/components/customs/Agents/DropdownSort/DropdownSort';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { motion } from 'framer-motion';
import { useMutation } from 'react-query';
// import NotesPagination from '@/components/customs/Notes/NotesPagination';
import Folder2 from '@/assets/icons/Folder2';
import DeleteModal from '@/components/customs/MyFiles/DeleteModal';
import FolderMenus from '@/components/customs/MyFiles/FolderMenus';
import NoteSortComponent from '@/components/customs/Notes/NoteSortComponent';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import { cn } from '@/lib/utils';
import { SlashIcon } from '@radix-ui/react-icons';
// import AllNotesFolders from '@/components/customs/Notes/AllNotesFolder';
// import AllNotes from '@/components/customs/Notes/AllNotes';

const Notes = () => {
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folder, resetFolder } = useFolderStore();
  const { folderIdPath, noteId } = useParams();

  const {
    // toggleView,
    setToggleView,
    setNotes,
    notes,
    // notesMeta,
    setSelectedNote,
  } = useNotesStore();
  const navigate = useNavigate();

  const { createNote, getNotes } = useNotes();
  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);
  const { mutateAsync: getNotesMutation } = useMutation(getNotes);
  // const [searchParams] = useSearchParams();
  // const sortQuery = searchParams.get('sort');

  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      return JSON.parse(item);
    }
    return null;
  };

  const sortTitle = getSortTitle();
  const paramsTitle = (query: string) => {
    let sortOrder;

    switch (query) {
      case 'title-asc':
        sortOrder = 'A-Z';
        break;

      case 'title-desc':
        sortOrder = 'Z-A';
        break;

      case 'date-created-desc':
        sortOrder = 'Latest';
        break;

      case 'date-created-asc':
        sortOrder = 'Oldest';
        break;

      case 'date-updated-desc':
        sortOrder = 'Last Updated';
        break;

      default:
        sortOrder = 'Sort';
    }

    return sortOrder;
  };

  const handleFetchNotes = () => {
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
    const payload = {
      title: '',
      content: 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };
    createNoteMutation(payload, {
      onSuccess: (res) => {
        handleFetchNotes();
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
    resetFolder();
  }, []);

  // useEffect for Create Notes

  return (
    <div className="p-0 w-full rounded-none h-[calc(100vh-58px)] text-text-paragraph">
      <div className="flex flex-row flex-1 h-full">
        <div className={`${noteId ? 'w-[25%]' : 'w-[100%]'} flex flex-col`}>
          <div
            className={`bg-input-and-foreground-main pl-6 py-4 rounded-md flex flex-col gap-8   ${
              noteId
                ? 'w-full overflow-hidden  border-r h-[100vh] border-stroke-main rounded-none '
                : 'w-full   '
            } `}
          >
            <div className="flex gap-4 flex-col">
              <div className="flex justify-between bg-red-500/0 items-center h-[2.5rem] gap-4 max-[455px]:flex-wrap">
                <Breadcrumb>
                  <BreadcrumbList
                    className={cn('flex items-center', folderIdPath && 'gap-4')}
                  >
                    <BreadcrumbItem className="flex w-fit">
                      <BreadcrumbLink
                        className={cn(
                          'text-2xl font-semibold text-text-paragraph cursor-default',
                          folderIdPath &&
                            'cursor-pointer text-xl text-textPrimary-500 hover:underline',
                          noteId && 'cursor-pointer',
                        )}
                        onClick={() => {
                          if ((folderIdPath && folder.folderName) || noteId) {
                            setNotes([]);
                            navigate('/notes');
                          }
                        }}
                      >
                        My Notes
                      </BreadcrumbLink>
                    </BreadcrumbItem>

                    <BreadcrumbSeparator>
                      {folderIdPath && folder.folderName ? (
                        <SlashIcon className="text-textPrimary-500" />
                      ) : (
                        ''
                      )}
                    </BreadcrumbSeparator>
                    <BreadcrumbItem className="flex gap-2">
                      <BreadcrumbLink className="truncate max-w-[20rem] text-xl font-semibold hover:underline cursor-default bg-red-500/0">
                        {folderIdPath ? folder.folderName : ''}
                      </BreadcrumbLink>
                      <BreadcrumbLink>
                        {folderIdPath && folder.folderName && (
                          <div className="hover:bg-gray-200 rounded-full px-0.5 flex items-center">
                            <DropdownSort
                              icon={
                                <ArrowDownHalfTriangle className="w-5 text-textPrimary-500" />
                              }
                              sortChildren={
                                <FolderMenus
                                  folderName={folder.folderName}
                                  folderId={folderIdPath!}
                                  insideFolder
                                  folderType="notes"
                                />
                              }
                              buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent p-0 pt-1 m-0 h-full hover:bg-transparent"
                            />
                          </div>
                        )}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
                {!noteId && !folderIdPath && (
                  <div className="flex gap-3 h-full items-center pr-6">
                    <Button
                      id="create-folder-button-notes"
                      variant="outline"
                      className="px-3 text-sm font-medium py-1.5 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
                      icon={<Folder2 className="w-4 h-4" />}
                      size="sm"
                      onClick={() =>
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <CreateUpdateFolder folderType="notes" />
                          ),
                          modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                        })
                      }
                    >
                      Create Folder
                    </Button>
                    <Button
                      id="new-note-button-notes"
                      disabled={isCreatingNewNote}
                      variant="default"
                      size="sm"
                      className="px-3 text-sm font-medium py-1.5"
                      icon={
                        // <MdOutlineStickyNote2 className="text-white text-xl" />
                        <Note className="w-5 h-5 text-white" />
                      }
                      onClick={() => handleCreateNewNote()}
                    >
                      New Note
                    </Button>
                  </div>
                )}
              </div>
              <div
                className={`flex gap-2 pr-6 items-center max-[455px]:flex-wrap max-[455px]:mt-[44px] ${noteId && ''}`}
              >
                <div className="max-[455px]:w-full">
                  <Searchbar
                    // className={`${noteId ? 'w-full' : 'w-[320px]'}  bg-white `}
                    className={cn(
                      'bg-background-main text-text-paragraph max-[455px]:w-full',
                      noteId && 'w-full',
                    )}
                  />
                </div>

                <DropdownSort
                  buttonClassName="bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main w-fit"
                  buttonChildClass="justify-start"
                  // @ts-ignore
                  name={noteId ? '' : paramsTitle(sortTitle) || 'Sort'}
                  sortChildren={<NoteSortComponent />}
                  disabled={!(notes.length > 1)}
                />
              </div>
            </div>

            <DeleteModal />

            {/* <div className="flex flex-col gap-2">
              <AllNotesFolders />
            </div> */}
            <div
              className={`${noteId && 'hover:overflow-y-auto scrollbar'} overflow-y-auto scrollbar -mt-2 pr-3.5`}
            >
              <Outlet />
            </div>
            {/* {isLoading ? (
              <div className="grid-cols-[repeat(auto-fit,minmax(380px,1fr))] grid gap-4">
                {Array.from({ length: 9 }, (_, index) => (
                  <NotesCardSkeleton key={`skeleton-${index}`} />
                ))}
              </div>
            ) : notes.length === 0 && !isLoading ? (
              // <div className="absolute left-40 top-[40vh] right-0 bottom-0">
              <div className="flex items-center justify-center flex-col gap-4 w-full h-[calc(100%-208px)]">
                <div className="p-6 rounded-full bg-gray-500">
                  <CgFileDocument className="w-8 h-8" />
                </div>
                <div className="flex flex-col gap-2 items-center">
                  <p className="font-semibold ">No notes created</p>
                  <p>You don't have any posts yet. Start creating content.</p>
                </div>
              </div>
            ) : (
              // </div>
              <div
                className={`grid grid-cols-1 gap-4 ${
                  toggleView
                    ? 'grid-cols-1  overflow-y-auto  hover:overflow-auto scrollbar'
                    : 'grid-cols-[repeat(auto-fill,minmax(380px,1fr))]'
                }`}
              >
                {notes.map((item) => (
                  <SingleNoteCard
                    item={item}
                    toggle={setToggleView}
                    refetch={() => handleFetchNotes()}
                    key={item._id}
                  />
                ))}
              </div>
            )} */}
            {/* <div className="hover:overflow-y-auto scrollbar">
              <AllNotes />
            </div> */}
            {/* <div className="justify-self-end ">
              <NotesPagination notesMeta={notesMeta} />
            </div> */}
          </div>
        </div>
        <motion.div
          initial={{
            width: '0%',
          }}
          animate={{
            width: noteId ? '75%' : '0%',
          }}
          transition={{
            duration: noteId ? 0.3 : 0,
          }}
          className="flex flex-col"
        >
          {noteId && (
            <ActiveNoteCard
              close={() => {
                setToggleView(false);
                setSelectedNote(undefined);
                if (!folderIdPath) {
                  navigate('/notes');
                } else {
                  navigate(`/notes/folders/${folderIdPath}`);
                }
              }}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Notes;
