/* eslint-disable consistent-return */
import { useEditor, EditorContent } from '@tiptap/react';
import Document from '@tiptap/extension-document';
import Highlight from '@tiptap/extension-highlight';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { addWhiteSpaces } from '@/lib/helpers/stringHelpers';
import { memo, useEffect } from 'react';
import { useTheme } from '@/components/ui/theme-provider';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';

interface EditableContentProps {
  content: string;
  onChange: (text: string, htmlContent: string) => void;
  onBlur: (plainText: string, htmlContent: string) => void;
  id: string;
  resetIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  isTemp?: boolean;
}

const EditableContent = ({
  content,
  onChange,
  onBlur,
  id,
  resetIndex,
  onKeyDown,
  isTemp,
}: EditableContentProps) => {
  const { theme } = useTheme();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const editor = useEditor({
    extensions: [
      Document,
      Paragraph,
      Text,
      Highlight.configure({
        multicolor: true,
        HTMLAttributes: {
          class: theme === 'dark' ? 'dark-mode-mark' : 'light-mode-mark',
        },
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'outline-none min-h-[2rem] text-transcript', // Apply the same styles
      },
      handleDOMEvents: {
        keydown: (_, event) => {
          if (
            (isTemp && (event.key === 'Enter' || event.key === 'Escape')) ||
            ((event.ctrlKey || event.metaKey) &&
              (event.key === 'z' ||
                event.key === 'y' ||
                (event.shiftKey && event.key === 'z')))
          ) {
            event.preventDefault();
          }
        },
      },
    },
  });

  const handleBlur = () => {
    if (editor && onBlur) {
      const htmlContent = editor.getHTML();
      const plainText = addWhiteSpaces(editor.getText());

      onBlur(plainText, htmlContent);
      editor.commands.blur();
    }
  };

  useEffect(() => {
    if (editor && content) {
      const currentHTML = editor.getHTML();

      if (currentHTML !== content) {
        const { from, to } = editor.state.selection;

        editor.commands.setContent(content, false);

        // Restore cursor position after content update
        if (editor.isFocused) {
          requestAnimationFrame(() => {
            editor.commands.setTextSelection({ from, to });
          });
        }
      }
    }
  }, [editor, content]);

  useEffect(() => {
    if (editor && onChange) {
      let timeoutId: NodeJS.Timeout;

      const handleResetHeight = () => {
        if (resetIndex != null && !isTemp) {
          resetReactVirtualized({ rowIndex: resetIndex });
        }
      };

      const handleUpdate = () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
          const htmlContent = editor.getHTML();
          const plainText = addWhiteSpaces(editor.getText());
          const value = plainText.replace(/\n/g, '');

          onChange(value, htmlContent);
        }, 300);
      };

      editor.on('update', () => {
        handleResetHeight();
        handleUpdate();
      });

      return () => {
        editor.off('update', handleUpdate);
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };
    }
  }, [editor, onChange]);

  useEffect(() => {
    if (!document.getElementById('tiptap-mark-styles')) {
      // console.log('tiptap-mark-styles');
      const styleEl = document.createElement('style');
      styleEl.id = 'tiptap-mark-styles';
      styleEl.innerHTML = `
        .dark-mode-mark, .light-mode-mark {
          color: black !important;
          background-color: #FFFEC5 !important;
          border-radius: 6px !important;
        }
      `;
      document.head.appendChild(styleEl);
    }
  }, [editor, content]);

  return (
    <EditorContent
      className="ProseMirror-focused"
      id={id}
      editor={editor}
      onBlur={handleBlur}
      onKeyDown={onKeyDown}
      onMouseLeave={() => {
        if (!isTemp) {
          handleBlur();
        }
      }}
    />
  );
};

export default memo(EditableContent);
