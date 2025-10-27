/* eslint-disable consistent-return */
import { useTheme } from '@/components/ui/theme-provider';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { addWhiteSpaces } from '@/lib/helpers/stringHelpers';
import Document from '@tiptap/extension-document';
import Highlight from '@tiptap/extension-highlight';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useRef } from 'react';

interface EditableContentProps {
  content: string;
  onChange: (text: string, htmlContent: string) => void;
  onBlur: (plainText: string, htmlContent: string) => void;
  id: string;
  resetIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  isTemp?: boolean;
  parentId?: string;
  isLastItem?: boolean;
}

const EditableContent = ({
  content,
  onChange,
  onBlur,
  id,
  resetIndex,
  onKeyDown,
  isTemp,
  parentId,
  isLastItem,
}: EditableContentProps) => {
  const { theme } = useTheme();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const mouseLeaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isUndoRedoOperationRef = useRef(false);
  const heightRecalcTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastContentLengthRef = useRef<number>(0);
  const isEditorFocusedRef = useRef<boolean>(false);
  const needsImmediateRecalcRef = useRef<boolean>(false);
  const lastEditorHeightRef = useRef<number>(0);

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
        class: `outline-none !whitespace-normal !break-normal text-transcript ${isLastItem ? 'min-h-[4rem] sr-only' : 'min-h-[2rem]'}`,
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
          if (
            (event.key === 'Delete' || event.key === 'Backspace') &&
            !view.state.selection.empty
          ) {
            const selectionSize =
              view.state.selection.to - view.state.selection.from;
            const isLargeDeletion = selectionSize > 100;

            if (isLargeDeletion) {
              needsImmediateRecalcRef.current = true;
            }
          }

          return false;
        },
        paste: () => {
          // Paste operations need immediate height recalculation
          needsImmediateRecalcRef.current = true;
          setTimeout(() => {
            if (resetIndex != null) {
              resetReactVirtualized({ rowIndex: resetIndex });
              if (editor) {
                lastContentLengthRef.current = editor.getHTML().length;
                // Update height tracking
                const editorElement = document
                  .getElementById(id)
                  ?.querySelector('.ProseMirror');
                if (editorElement) {
                  lastEditorHeightRef.current = editorElement.scrollHeight;
                }
              }
            }
          }, 100);
          return false;
        },
        input: () => {
          // Check if we need immediate recalculation (after paste or large deletion)
          if (needsImmediateRecalcRef.current) {
            setTimeout(() => {
              if (resetIndex != null) {
                resetReactVirtualized({ rowIndex: resetIndex });
                if (editor) {
                  lastContentLengthRef.current = editor.getHTML().length;

                  const editorElement = document
                    .getElementById(id)
                    ?.querySelector('.ProseMirror');
                  if (editorElement) {
                    lastEditorHeightRef.current = editorElement.scrollHeight;
                  }
                }
              }
              needsImmediateRecalcRef.current = false;
            }, 100);
          }
          return false;
        },
      },
    },
  });

  const handleBlur = () => {
    if (editor && onBlur) {
      const htmlContent = editor.getHTML();
      const plainText = addWhiteSpaces(editor.getText());

      isEditorFocusedRef.current = false;
      onBlur(plainText, htmlContent);
      editor.commands.blur();

      // Recalculate height after blur to ensure proper sizing
      if (resetIndex != null && !isTemp) {
        setTimeout(() => {
          lastContentLengthRef.current = editor.getHTML().length;
          const editorElement = document
            .getElementById(id)
            ?.querySelector('.ProseMirror');
          if (editorElement) {
            lastEditorHeightRef.current = editorElement.scrollHeight;
          }
          resetReactVirtualized({ rowIndex: resetIndex });
        }, 50);
      }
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
        if (isUndoRedoOperationRef.current) return;
        if (isEditorFocusedRef.current) return;

        if (resetIndex != null && !isTemp) {
          if (heightRecalcTimeoutRef.current) {
            clearTimeout(heightRecalcTimeoutRef.current);
          }

          // recalculate after idle time
          heightRecalcTimeoutRef.current = setTimeout(() => {
            if (!isEditorFocusedRef.current) {
              resetReactVirtualized({ rowIndex: resetIndex });
              if (editor) {
                lastContentLengthRef.current = editor.getHTML().length;
                const editorElement = document
                  .getElementById(id)
                  ?.querySelector('.ProseMirror');
                if (editorElement) {
                  lastEditorHeightRef.current = editorElement.scrollHeight;
                }
              }
            }
          }, 500);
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
        if (editor && resetIndex != null) {
          const currentLength = editor.getHTML().length;
          const lengthDiff = currentLength - lastContentLengthRef.current;
          const absoluteDiff = Math.abs(lengthDiff);

          const editorElement = document
            .getElementById(id)
            ?.querySelector('.ProseMirror') as HTMLElement;
          const currentHeight = editorElement?.scrollHeight || 0;
          const heightDiff = Math.abs(
            currentHeight - lastEditorHeightRef.current,
          );

          if (absoluteDiff > 200 || heightDiff > 5) {
            needsImmediateRecalcRef.current = true;
            setTimeout(() => {
              resetReactVirtualized({ rowIndex: resetIndex });
              lastContentLengthRef.current = currentLength;
              if (editorElement) {
                lastEditorHeightRef.current = editorElement.scrollHeight;
              }
              needsImmediateRecalcRef.current = false;
            }, 150);
          }
        }

        handleUpdate();
      };

      const handleFocus = () => {
        isEditorFocusedRef.current = true;
        if (heightRecalcTimeoutRef.current) {
          clearTimeout(heightRecalcTimeoutRef.current);
        }

        const editorElement = document
          .getElementById(id)
          ?.querySelector('.ProseMirror') as HTMLElement;
        if (editorElement) {
          lastEditorHeightRef.current = editorElement.scrollHeight;
        }
      };

      const handleEditorBlur = () => {
        isEditorFocusedRef.current = false;
        handleResetHeight();
      };

      editor.on('update', handleTransaction);
      editor.on('focus', handleFocus);
      editor.on('blur', handleEditorBlur);
      editor.on('create', () => {
        if (editor) {
          lastContentLengthRef.current = editor.getHTML().length;
          const editorElement = document
            .getElementById(id)
            ?.querySelector('.ProseMirror') as HTMLElement;
          if (editorElement) {
            lastEditorHeightRef.current = editorElement.scrollHeight;
          }
        }
      });

      return () => {
        editor.off('update', handleTransaction);
        editor.off('focus', handleFocus);
        editor.off('blur', handleEditorBlur);
        editor.off('create');
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        if (heightRecalcTimeoutRef.current) {
          clearTimeout(heightRecalcTimeoutRef.current);
        }
      };
    }
  }, [editor, onChange, resetIndex, isTemp, resetReactVirtualized, id]);

  useEffect(() => {
    if (!document.getElementById('tiptap-mark-styles')) {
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

  // Set up mouse leave detection on parent container
  useEffect(() => {
    if (!parentId || isTemp) return;

    const parentElement = document.getElementById(parentId);
    if (!parentElement) return;

    let initialContent = editor?.getHTML() || '';

    const handleMouseEnter = () => {
      if (mouseLeaveTimeoutRef.current) {
        clearTimeout(mouseLeaveTimeoutRef.current);
        mouseLeaveTimeoutRef.current = null;
      }

      if (editor) {
        initialContent = editor.getHTML();
      }
    };

    const handleMouseLeave = (e: MouseEvent) => {
      if (mouseLeaveTimeoutRef.current) {
        clearTimeout(mouseLeaveTimeoutRef.current);
      }

      // Check if mouse is actually leaving the parent container
      const relatedTarget = e.relatedTarget as HTMLElement;
      if (relatedTarget && parentElement.contains(relatedTarget)) return;

      if (editor) {
        const currentContent = editor.getHTML();
        if (currentContent !== initialContent) {
          mouseLeaveTimeoutRef.current = setTimeout(() => {
            handleBlur();
          }, 100);
        }
      }
    };

    parentElement.addEventListener('mouseleave', handleMouseLeave);
    parentElement.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      parentElement.removeEventListener('mouseleave', handleMouseLeave);
      parentElement.removeEventListener('mouseenter', handleMouseEnter);
      if (mouseLeaveTimeoutRef.current) {
        clearTimeout(mouseLeaveTimeoutRef.current);
      }
    };
  }, [parentId, isTemp, editor]);

  // Listen to undo/redo events to prevent height reset flickering
  useEffect(() => {
    const handleUndoStart = () => {
      isUndoRedoOperationRef.current = true;
      setTimeout(() => {
        isUndoRedoOperationRef.current = false;
      }, 100);
    };

    const handleRedoStart = () => {
      isUndoRedoOperationRef.current = true;
      setTimeout(() => {
        isUndoRedoOperationRef.current = false;
      }, 100);
    };

    document.addEventListener('undoEdit', handleUndoStart);
    document.addEventListener('redoEdit', handleRedoStart);

    return () => {
      document.removeEventListener('undoEdit', handleUndoStart);
      document.removeEventListener('redoEdit', handleRedoStart);
    };
  }, []);

  return (
    <EditorContent
      className="ProseMirror-focused"
      id={id}
      editor={editor}
      onBlur={handleBlur}
      onKeyDown={onKeyDown}
    />
  );
};

export default EditableContent;
