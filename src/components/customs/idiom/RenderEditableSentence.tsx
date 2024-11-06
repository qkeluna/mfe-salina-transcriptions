import { memo } from 'react';
import ContentEditable, { ContentEditableEvent } from 'react-contenteditable';

type Props = {
  partOfSentence: string | JSX.Element[];
  editInfo: string;
  handleOnInputChange: (e: ContentEditableEvent) => void;
  handleEditMode: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  isEditing: boolean;
  isSubmiting: boolean;
};

const RenderEditableSentence = ({
  partOfSentence,
  isEditing,
  editInfo,
  handleOnInputChange,
  handleEditMode,
  isSubmiting,
}: Props) => {
  if (isEditing) {
    return (
      <ContentEditable
        id="editable-sentence"
        className="outline-none"
        html={editInfo}
        onChange={handleOnInputChange}
        onKeyDown={handleEditMode}
      />
    );
  }

  if (isSubmiting) {
    return editInfo;
  }
  return <span>{partOfSentence}</span>;
};

export default memo(RenderEditableSentence);
