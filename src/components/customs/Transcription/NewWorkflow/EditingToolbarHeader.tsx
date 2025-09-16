import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEditingContext } from '../../Wrappers/EditingContext';
import EditingToolbar from './EditingToolbar';

const EditingToolbarHeader = () => {
  const {
    onTranscriptEditingClose,
    onTranslationsEditingClose,
    isSavingEdit,
    location,
  } = useEditingContext();

  const { isTranscriptEditing, isTranslationsEditing } = transcribeStore([
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);

  return (
    <EditingToolbar
      isTranscriptEditing={isTranscriptEditing}
      isTranslationsEditing={isTranslationsEditing}
      onTranscriptEditingClose={onTranscriptEditingClose}
      onTranslationsEditingClose={onTranslationsEditingClose}
      position="full"
      className="relative bottom-auto left-auto right-auto top-auto z-auto m-0 p-0"
      isSavingEdit={isSavingEdit}
      location={location}
    />
  );
};

export default EditingToolbarHeader;
