import { memo } from 'react';
import ContentEditable, { ContentEditableEvent } from 'react-contenteditable';

type Props = {
  partOfSentence: string | JSX.Element[];
  editInfo: string;
  handleOnInputChange: (e: ContentEditableEvent) => void;
  handleEditMode: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  isEditing: boolean;
  id: string;
  handleSave: () => void;
};

/**
 * Render an editable sentence based on the editing state.
 * Displays a content editable area when in editing mode,
 * the edited information when submitting, or the original
 * part of the sentence when not editing.
 *
 * @param {string | JSX.Element[]} partOfSentence - The original sentence or elements to display.
 * @param {boolean} isEditing - Indicates if the component is in editing mode.
 * @param {string} editInfo - The current edited information to display.
 * @param {function} handleOnInputChange - Function to handle input changes.
 * @param {function} handleEditMode - Function to handle key events for editing.
 * @param {boolean} isSubmiting - Indicates if the current state is submitting.
 */
const RenderEditableSentence = ({
  partOfSentence,
  isEditing,
  editInfo,
  handleOnInputChange,
  handleEditMode,
  id,
  handleSave,
}: Props) => {
  if (isEditing) {
    return (
      <ContentEditable
        id={`editable-sentence-${id}`}
        className="outline-none"
        html={editInfo}
        onChange={handleOnInputChange}
        onKeyDown={handleEditMode}
        onBlur={handleSave}
      />
    );
  }

  return <span>{partOfSentence}</span>;
};

export default memo(RenderEditableSentence);
