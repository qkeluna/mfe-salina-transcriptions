/**
 * BlockNoteContent component adds and updates new content for notes using the BlockNoteContent dependencies.
 * Functions such as italisize, add images, add tables, strikethrough is based on the BlockNoteContent dependency
 *
 * @param {Object} props - Component properties.
 * @param {boolean} [props.selectedNoteContent] -
 * @param {string} [props.handleSave] -
 * @param {boolean} [props.pathname] -
 * @param {boolean} [props.handleContentChange] -
 * @param {boolean} [props.selectedNoteTitle] -
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-danger */
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';
import { useNotesStore } from '@/zustand/stores/notesStore';
import '@blocknote/core/fonts/inter.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import { useCreateBlockNote } from '@blocknote/react';
// import '@blocknote/react/style.css';
import { debounce } from 'lodash';
import { useEffect, useRef, useState } from 'react';
// import '@/styles/CustomBlockNoteStyle.css';

const BlockNoteContent = ({
  // contentArray,
  // setEditedContentArray,
  selectedNoteContent,
  // selectedNote,
  // editedContentArray,
  handleSave,
  pathname,
  handleContentChange,
  selectedNoteTitle,
}: any) => {
  const { isTagsModalOpen, setCurrentNote } = useNotesStore();
  const editor = useCreateBlockNote();

  const [isFloaterInDOM, setisFloaterInDOM] = useState<boolean>(false);
  const lastSavedContentRef = useRef<string>('');
  // const addButtonRef = useRef<HTMLDivElement | null>(null);
  // const dragHandleButtonRef = useRef<HTMLDivElement | null>(null);
  const clickedAddButton = useRef(false);
  const clickedDragHandleButton = useRef(false);
  const { theme } = useTheme();

  /**
   * Handles mouse down event on the add button.
   * Ensures the button and its parent elements are visible.
   */
  // const handleAddButtonMouseDown = () => {
  //   if (addButtonRef.current) {
  //     addButtonRef.current.removeAttribute('aria-hidden');
  //     let parent = addButtonRef.current.parentElement;
  //     while (parent) {
  //       parent.removeAttribute('aria-hidden');
  //       parent = parent.parentElement;
  //     }
  //   }
  //   clickedAddButton.current = true;
  // };

  /**
   * Handles mouse down event on the drag handle button.
   * Ensures the button and its parent elements are visible.
   */
  // const handleDragHandleButtonMouseDown = () => {
  //   if (dragHandleButtonRef.current) {
  //     dragHandleButtonRef.current.removeAttribute('aria-hidden');
  //     let parent = dragHandleButtonRef.current.parentElement;
  //     while (parent) {
  //       parent.removeAttribute('aria-hidden');
  //       parent = parent.parentElement;
  //     }
  //   }
  //   clickedDragHandleButton.current = true;
  // };

  /**
   * For initialization; on mount, convert the initial HTML to blocks and replace the default editor's content.
   */
  useEffect(() => {
    async function loadInitialContent() {
      const content =
        selectedNoteContent === 'Write Something Here '
          ? ''
          : selectedNoteContent;
      try {
        // Try parsing as JSON first
        // console.log('Loading content:', content);
        const blocks = JSON.parse(content);
        // console.log('Parsed blocks:', blocks);
        editor.replaceBlocks(editor.document, blocks);
      } catch (e) {
        // console.log('JSON parsing failed, falling back to HTML:', e);
        // Fallback to HTML parsing if JSON parsing fails
        const blocks = await editor.tryParseHTMLToBlocks(content);
        // console.log('HTML parsed blocks:', blocks);
        editor.replaceBlocks(editor.document, blocks);
      }
    }
    loadInitialContent();
  }, [editor, selectedNoteContent]);

  const onBlur = async () => {
    if (clickedAddButton.current || clickedDragHandleButton.current) {
      clickedAddButton.current = false;
      clickedDragHandleButton.current = false;
      return;
    }

    const blocks = editor.document;
    // console.log('Editor blocks on blur:', blocks);
    const content = JSON.stringify(blocks);
    // console.log('Stringified content on blur:', content);
    if (content !== lastSavedContentRef.current) {
      handleSave(selectedNoteTitle || '', content);
      lastSavedContentRef.current = content;
    }
  };

  const onChange = async () => {
    const blocks = editor.document;
    // console.log('Editor blocks on change:', blocks);
    const content = JSON.stringify(blocks);
    // console.log('Stringified content on change:', content);
    setCurrentNote(content);
    handleContentChange(content);
  };

  const modalFloaterChecker = () => {
    const modalFloaterClass = document.getElementsByClassName('modal_floater');

    const isMatching = /\/notes\/.+/.test(window.location.href);

    if (isMatching) {
      setTimeout(() => {
        modalFloaterChecker();
      }, 1500);
    }

    if (modalFloaterClass.length > 0) {
      setisFloaterInDOM(true);
    } else {
      setisFloaterInDOM(false);
    }
  };

  const toggleOnBlur = debounce(onBlur, 500);

  useEffect(() => {
    modalFloaterChecker();
  }, []);

  useEffect(() => {
    const container = document.querySelector('.bn-container') as HTMLElement;

    if (container) {
      const backgroundColor =
        // eslint-disable-next-line no-nested-ternary
        theme !== 'light' ? '#2B2A27' : 'white';

      container.style.setProperty(
        '--bn-colors-editor-background',
        backgroundColor,
      );
    }
  }, [theme, pathname]);

  return (
    <BlockNoteView
      key={isFloaterInDOM ? 1 : 2}
      editable={!isFloaterInDOM}
      editor={editor}
      theme={theme === 'light' ? 'light' : 'dark'}
      onBlur={toggleOnBlur}
      onChange={onChange}
      className={cn('h-full w-full', isTagsModalOpen && 'hidden')}
      sideMenu
    >
      {/* <SideMenuController
        sideMenu={(props) => (
          <SideMenu {...props}>
            <TooltipWrapper side="right" content="Click to open menu">
              <div
                ref={addButtonRef}
                onMouseDown={handleAddButtonMouseDown}
                className="flex justify-center items-center"
                {...props}
              >
                <AddBlockButton {...props} />
              </div>
            </TooltipWrapper>

            <TooltipWrapper side="right" content="Drag to move">
              <div
                ref={dragHandleButtonRef}
                onMouseDown={handleDragHandleButtonMouseDown}
                className="flex justify-center items-center"
                {...props}
              >
                <DragHandleButton {...props} />
              </div>
            </TooltipWrapper>
          </SideMenu>
        )}
      /> */}
    </BlockNoteView>
  );
};

export default BlockNoteContent;
