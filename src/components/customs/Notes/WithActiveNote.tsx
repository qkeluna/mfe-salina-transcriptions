import { useParams, useSearchParams } from 'react-router-dom';
// import { useNotesStore } from '@/zustand/stores/notesStore';
import AllNotes from './AllNotes';
import AllNotesFolder from './AllNotesFolder';

const WithActiveNote = () => {
  const [searchParams] = useSearchParams();

  const typeFromParams = searchParams.get('type');
  // const { toggleView } = useNotesStore();
  const { noteId } = useParams();

  return (
    <>
      {/* FOLDERS */}

      {noteId && <AllNotesFolder />}

      {/* FILES */}
      {typeFromParams !== 'folders' && (
        <div className="mt-0">
          <AllNotes />
        </div>
      )}
    </>
  );
};

export default WithActiveNote;
