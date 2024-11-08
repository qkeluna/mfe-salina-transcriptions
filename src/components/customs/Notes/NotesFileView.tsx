/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-array-index-key */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable import/extensions */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import { useFolderService } from '@/dataServices/bebot/folder';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation } from 'react-query';
import { useNotes } from '@/dataServices/salina/getNotes';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { CgFileDocument } from 'react-icons/cg';
import { useInView } from 'react-intersection-observer';
import NotesCardSkeleton from '../Skeletons/NotesCardSkeleton';
import SingleNoteCard from './SingleNoteCard';

const NotesFileView = () => {
  const { modalConfig } = useMainStore(['modalConfig']);
  const { getFolders } = useFolderService();
  const { folderIdPath, noteId } = useParams();
  const { setFolder, folder } = useFolderStore();

  // const [searchParams] = useSearchParams();
  // const activeSort: GetFilesPayload['sort'] =
  //   (searchParams.get('sort') as GetFilesPayload['sort']) ||
  //   'date-created-desc';
  //   const { user } = useAuthStore();
  //   const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  //   const [sort] = useState('date-created-desc');
  //   const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const { data: foldersData, refetch: singleFolderRefetch } = getFolders(
    {
      folder_id: folderIdPath,
      limit: 20,
      folder_type: 'notes',
    },
    !!folderIdPath,
  );

  const { getNotes } = useNotes();
  const { mutateAsync: getNotesMutation } = useMutation(getNotes);

  const {
    notes,
    setNotes,
    // setSelectedNote,
    // selectedNote,
    // toggleView,
    setToggleView,
    setNotesMeta,
    notesMeta,
  } = useNotesStore();

  const [isRefetchLoading, setIsRefetchLoading] = useState(false);
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(notesMeta?.total / notesMeta?.per_page);
  const searchQuery = searchParams.get('query');
  // const sortQuery = searchParams.get('sort');
  // const pageQuery = searchParams.get('page');
  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      return JSON.parse(item);
    }
    return null;
  };

  const sortTitle = getSortTitle();
  const handleFetchNotes = () => {
    // setIsLoading(true);

    const payload = {
      search: searchQuery || '',
      sort: sortTitle || '',
      folder_id: folderIdPath || '',
      limit: 12,
    };

    getNotesMutation(payload, {
      onSuccess: (res) => {
        setNotesMeta(res.meta.pagination);
        setNotes(res.data);
        // setIsLoading(false);
      },
      onError: () => {
        // console.log('ERROR');
      },
    });
  };

  const handleFetchNextPage = () => {
    setIsRefetchLoading(true);
    const payload = {
      search: searchQuery || '',
      sort: sortTitle || '',
      limit: 9,
    };

    if (page) {
      // @ts-ignore
      payload.page = page;
    }

    getNotesMutation(payload, {
      onSuccess: (res) => {
        setNotesMeta(res.meta.pagination);
        setNotes([...notes, ...res.data]);
        // console.log([...notes, ...res.data]);

        setIsRefetchLoading(false);

        // setIsLoading(false);
      },
      onError: () => {
        // console.log('ERROR');
      },
    });
  };

  useEffect(() => {
    // if (notes.length === 0) {
    // }
    handleFetchNotes();
    // setNotes(notesData);
    // handleFetchNotes();
  }, [searchQuery]);

  useEffect(() => {
    try {
      setFolder({
        folderName: foldersData?.data[0].folder_name!,
        refetch: singleFolderRefetch,
      });
    } catch (ex) {
      navigate('/notes');
    }
  }, [modalConfig.modalOpen, foldersData, folder.isOpenModal]);

  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView && page < totalPages) {
      setPage((prev) => prev + 1);
    }
  }, [inView]);

  useEffect(() => {
    if (page !== 1) {
      handleFetchNextPage();
    }
    // console.log(notes);
  }, [page]);

  return (
    <div className="w-full flex flex-col gap-4  overflow-hidden">
      {/* <p className="font-semibold text-lg ">Notes</p> */}
      {notes?.length === 0 ? (
        // <div className="absolute left-40 top-[40vh] right-0 bottom-0">
        <div className="flex items-center justify-center flex-col gap-4 w-full h-[calc(100%-208px)]">
          <div className="p-6 rounded-full bg-gray-500">
            <CgFileDocument className="w-8 h-8 text-black" />
          </div>
          <div className="flex flex-col gap-2 items-center">
            <p className="font-semibold ">No notes created</p>
            <p>You don't have any posts yet. Start creating content.</p>
          </div>
        </div>
      ) : (
        // </div>
        <div
          className={`grid   gap-4 ${
            noteId
              ? 'grid-cols-1   hover:overflow-y-auto scrollbar '
              : 'grid-cols-[repeat(auto-fill,minmax(380px,1fr))]'
          }`}
        >
          {/* @ts-ignore */}
          {notes?.map((item, index) => (
            //
            <div
              ref={index === notes.length - 1 ? ref : null}
              key={`${item}-${index}`}
            >
              <SingleNoteCard
                item={item}
                toggle={setToggleView}
                refetch={() => handleFetchNotes()}
                key={item._id}
              />
            </div>
          ))}
        </div>
      )}
      {isRefetchLoading && (
        <div className="grid-cols-[repeat(auto-fit,minmax(380px,1fr))] grid gap-4">
          {Array.from({ length: 9 }, (_, index) => (
            <NotesCardSkeleton key={`skeleton-${index}`} />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotesFileView;
