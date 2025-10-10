/* eslint-disable consistent-return */
import { useTheme } from '@/components/ui/theme-provider';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { addWhiteSpaces } from '@/lib/helpers/stringHelpers';
import Document from '@tiptap/extension-document';
import Highlight from '@tiptap/extension-highlight';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { EditorContent, useEditor } from '@tiptap/react';
import { memo, useEffect } from 'react';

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
        class:
          'outline-none min-h-[2rem] !whitespace-normal !break-normal text-transcript',
      },
      handleDOMEvents: {
        keydown: (view, event) => {
          if (
            (isTemp && (event.key === 'Enter' || event.key === 'Escape')) ||
            ((event.ctrlKey || event.metaKey) &&
              (event.key === 'z' ||
                event.key === 'y' ||
                (event.shiftKey && event.key === 'z')))
          ) {
            event.preventDefault();
            return true;
          }

          // Handle clear operations (Ctrl+A + Delete/Backspace, Select All + Delete, or any text selection clearing)
          if ((event.ctrlKey || event.metaKey) && event.key === 'a') {
            setTimeout(() => {
              if (resetIndex != null) {
                resetReactVirtualized({ rowIndex: resetIndex });
              }
            }, 50);
          } else if (
            (event.key === 'Delete' || event.key === 'Backspace') &&
            !view.state.selection.empty
          ) {
            // Any text selection being deleted
            const selectionSize =
              view.state.selection.to - view.state.selection.from;
            const isSignificantDeletion = selectionSize > 10;

            if (
              isSignificantDeletion ||
              (view.state.selection.from === 0 &&
                view.state.selection.to === view.state.doc.content.size)
            ) {
              setTimeout(() => {
                if (resetIndex != null) {
                  resetReactVirtualized({ rowIndex: resetIndex });
                }
              }, 50);
            }
          }

          return false;
        },
        paste: () => {
          // Trigger height recalculation after paste operation
          setTimeout(() => {
            if (resetIndex != null) {
              resetReactVirtualized({ rowIndex: resetIndex });
            }
          }, 50);
          return false;
        },
        input: () => {
          // Handle all input changes including clearing content
          setTimeout(() => {
            if (resetIndex != null) {
              resetReactVirtualized({ rowIndex: resetIndex });
            }
          }, 50);
          return false;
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

        editor.commands.setContent(content, false, {
          preserveWhitespace: 'full',
        });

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
          const text = editor.getText();

          onChange(text, htmlContent);
        }, 300);
      };

      const handleTransaction = () => {
        handleResetHeight();
        handleUpdate();
      };

      editor.on('update', handleTransaction);
      editor.on('transaction', handleResetHeight);

      return () => {
        editor.off('update', handleTransaction);
        editor.off('transaction', handleResetHeight);
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };
    }
  }, [editor, onChange, resetIndex, isTemp, resetReactVirtualized]);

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
