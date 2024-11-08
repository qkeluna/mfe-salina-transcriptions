import { useParams, useSearchParams } from 'react-router-dom';
// import { useNotesStore } from '@/zustand/stores/notesStore';

import AllNotes from './AllNotes';
// import AllNotesFolder from './AllNotesFolder';
import AllFolders from '../MyFiles/AllFolders';

const NotesDashboard = () => {
  const [searchParams] = useSearchParams();

  const typeFromParams = searchParams.get('type');
  //   const { toggleView } = useNotesStore();
  const { noteId } = useParams();

  return (
    <>
      {/* FOLDERS */}

      {!noteId && <AllFolders folderType="notes" />}
      {/* {!noteId && <AllNotesFolder />} */}

      {/* FILES */}
      {typeFromParams !== 'folders' && (
        <div className="overflow-y-auto mt-5">
          <AllNotes />
        </div>
      )}
    </>
  );
};

export default NotesDashboard;
