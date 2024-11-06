/* eslint-disable no-plusplus */
/* eslint-disable react/no-danger */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-lonely-if */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/jsx-boolean-value */
/* eslint-disable react/self-closing-comp */
import { InfoCircleFilled } from '@/assets/icons';
import { Button, Label } from '@/components/ui';
import { PlusIcon } from '@radix-ui/react-icons';
import '@/styles/scrollbar.css';
import '@/styles/ContentEditable.css';
import { createRoot } from 'react-dom/client';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { createAgentsLang } from '@/lib/lang/agentLang';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { useTheme } from '@/components/ui/theme-provider';

const MAX_LENGTH = 177323;

interface Props {
  promptRef: React.RefObject<HTMLDivElement>;
  value?: string;
  hasPromt?: boolean;
  setHasPromt: React.Dispatch<React.SetStateAction<boolean | undefined>>;
  agentStatus: string;
  isEditMode: boolean;
}

const ContentEditable = ({
  promptRef,
  value,
  hasPromt,
  setHasPromt,
  agentStatus,
  isEditMode,
}: Props) => {
  // ZUSTAND GLOBAL STORE
  const {
    addEmptyKey,
    addEmptyValue,
    inputValue,
    removeKeyValuePair,
    clearInputKeyandValue,
  } = useInstructBotStore();

  const [content, setContent] = useState('');
  const { setIsContentDirty } = useInstructBotStore();

  const { theme } = useTheme();

  // const handleRemoveSpan = useCallback(
  //   (event: React.MouseEvent<SVGSVGElement, MouseEvent>, key: number) => {
  //     const parentSpan = (event.target as SVGElement).closest('span');

  //     if (parentSpan) {
  //       parentSpan.remove();
  //       removeKeyValuePair(key);
  //     }
  //   },
  //   [removeKeyValuePair],
  // );

  const handleAddUserInput = () => {
    promptRef!.current!.focus();
    setHasPromt(undefined);

    if (promptRef.current) {
      // Focus on the contenteditable div
      const originalLength = inputValue.length;
      const newTagElement = document.createElement('span');
      const newKey = `parent-span-${originalLength}`;
      newTagElement.id = newKey;
      newTagElement.className = `py-1 px-2 my-[4px] border rounded-full inline-flex items-center gap-2 cursor-pointer ${theme === 'light' ? 'border-[#27286D]' : 'border-stroke-card'}`;
      newTagElement.contentEditable = 'false';
      newTagElement.dataset.keyIndex = `${originalLength}`; // Set data attribute

      const root = createRoot(newTagElement);

      root.render(<>User Input</>);

      const nbspBefore = document.createTextNode('\u00A0');
      // const nbspAfter = document.createTextNode('\u00A0');

      if (promptRef.current) {
        // Get the current selection range
        const selection = window.getSelection();
        const range = selection?.getRangeAt(0)?.cloneRange(); // Use the non-null assertion here

        if (range) {
          // Insert the new element at the cursor position
          range.deleteContents();
          range.insertNode(nbspBefore.cloneNode(true));
          range.insertNode(newTagElement);
          // range.insertNode(nbspAfter.cloneNode(true));

          range.collapse(false);

          // Update the selection with the new range
          selection?.removeAllRanges();
          selection?.addRange(range);

          // Set focus to the inserted element
          promptRef!.current!.focus();

          addEmptyKey();
          addEmptyValue();
        }
      }
    }
  };

  const trackSpans = (parentSpan: HTMLElement) => {
    const spans = Array.from(parentSpan.querySelectorAll('span'));
    return spans.map((span) => ({
      id: span.id,
      text: span.innerText.trim(),
    }));
  };

  const handleSpanRemoval = (parentSpan: HTMLElement, trackedSpans: any[]) => {
    const currentSpans = Array.from(parentSpan.querySelectorAll('span'));
    const currentSpanIds = new Set(currentSpans.map((span) => span.id));

    trackedSpans.forEach((tracked) => {
      if (!currentSpanIds.has(tracked.id) || tracked.text.trim() === '') {
        // Span was removed or is empty
        const index = parseInt(tracked.id.split('-').pop(), 10);

        if (!Number.isNaN(index)) {
          // Remove the key-value pair using the index
          removeKeyValuePair(index);
        }

        // Remove the empty span if it still exists
        const emptySpan = parentSpan.querySelector(`#${tracked.id}`);
        if (emptySpan) {
          emptySpan.remove();
        }
      }
    });
  };

  const setupMutationObserver = (
    parentSpan: HTMLElement,
    trackedSpans: any[],
  ) => {
    const observer = new MutationObserver((mutationsList) => {
      mutationsList.forEach((mutation) => {
        if (mutation.type === 'childList') {
          handleSpanRemoval(parentSpan, trackedSpans);
        }
      });
    });

    observer.observe(parentSpan, { childList: true, subtree: true });
    return observer;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const contentDiv = promptRef.current;
    if (
      contentDiv &&
      contentDiv.innerText.length >= MAX_LENGTH &&
      event.key !== 'Backspace' &&
      event.key !== 'Delete'
    ) {
      event.preventDefault();
    }
    // event.preventDefault();
    if (event.key === 'Enter') {
      event.preventDefault();

      // Insert two <br> elements
      const selection = window.getSelection();
      const range: any = selection?.getRangeAt(0);
      const br1 = document.createElement('br');
      const br2 = document.createElement('br');

      // Insert the first <br>
      range?.insertNode(br1);

      // Insert the second <br>
      range?.insertNode(br2);

      // Move the cursor to the end of the second <br>
      range?.setStartAfter(br2);
      range?.setEndAfter(br2);

      // Update the selection with the new range
      selection?.removeAllRanges();
      selection?.addRange(range);

      // Additional handling for Enter key if needed
      // For example, you might want to scroll to the new line or focus on a specific element.
    } else if (event.key === 'Backspace') {
      const selection = window.getSelection();
      const range = selection?.getRangeAt(0);

      if (range) {
        const parentSpan = range.startContainer.parentElement as HTMLElement;

        // console.log('parentSpan', parentSpan);

        if (parentSpan) {
          // Track spans before deletion
          const trackedSpans = trackSpans(parentSpan);
          // console.log('trackedSpans', trackedSpans);

          // Setup MutationObserver
          setupMutationObserver(parentSpan, trackedSpans);
        }
      }
    }
    // const contentText = promptRef.current?.innerText || '';
    // if (contentText.length >= MAX_LENGTH && event.key !== 'Backspace') {
    //   event.preventDefault();
    // }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();

    // Get the plain text from the clipboard
    const text = event.clipboardData.getData('text/plain');
    // const contentDiv = event.currentTarget;
    // const currentContent = contentDiv.innerText;

    // Create a temporary div to hold the pasted content
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = text;

    // Remove all inline styles and class names
    const removeStylesAndClasses = (element: HTMLElement) => {
      element.removeAttribute('style');
      element.removeAttribute('class');
      Array.from(element.children).forEach((child) =>
        removeStylesAndClasses(child as HTMLElement),
      );
    };
    removeStylesAndClasses(tempDiv);

    // Combine existing content with sanitized pasted content
    // const combinedContent = currentContent + tempDiv.innerText;

    // Truncate combined content if it exceeds the max length
    // const allowedContent = combinedContent.slice(0, MAX_LENGTH);
    const allowedText = text.slice(0, MAX_LENGTH);

    // Clear the current content and insert the allowed content
    // contentDiv.innerHTML = '';
    document.execCommand('insertText', false, allowedText);
  };

  // const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
  //   event.preventDefault();

  //   const text = event.clipboardData.getData('text/plain');
  //   const allowedText = text.slice(0, MAX_LENGTH); // Limit the pasted text to MAX_LENGTH
  //   document.execCommand('insertText', false, allowedText);
  // };

  const handleInput = (event: React.FormEvent<HTMLDivElement>) => {
    event.preventDefault();
    const contentDiv = event.currentTarget;
    const isContentEmpty = contentDiv.innerText.trim() === '';

    if (isContentEmpty) {
      clearInputKeyandValue();
      setIsContentDirty(false);
    } else {
      setIsContentDirty(true);
    }

    const currentContent = contentDiv.innerText;
    if (currentContent.length > MAX_LENGTH) {
      contentDiv.innerText = currentContent.slice(0, MAX_LENGTH);
      event.preventDefault();
    }

    setHasPromt(undefined);
  };
  useEffect(() => {
    if (value) {
      setContent(value);
    }
  }, [value]);

  useEffect(() => {
    if (content === value) {
      const updatedContent = content.replace(/(\S+)\n/g, (match) => {
        // Replace double spaces with a span tag including the word
        const spanStyles = {
          padding: '2px 16px', // You can adjust the padding values
          border: '1px solid #27286D',
          'border-radius': '9999px', // Use a high value for a rounded shape
          display: 'inline-flex',
          'align-items': 'center',
          gap: '8px', // Adjust the gap as needed
          cursor: 'pointer',
        };

        return ` <span style="${Object.entries(spanStyles)
          .map(([key, val]) => `${key}:${val}`)
          .join(';')}">${match}</span> `;
      });

      setContent(updatedContent);
    }
  }, [content]); // Trigger the effect whenever the content changes

  return (
    <div className="grid items-center w-full gap-2">
      <Label htmlFor="prompt" className="flex items-center w-full gap-2">
        Prompt{' '}
        <HoverCard>
          <HoverCardTrigger asChild>
            <div>
              <InfoCircleFilled
                height={16}
                width={16}
                color="#033158"
                className="cursor-pointer"
              />
            </div>
          </HoverCardTrigger>
          <HoverCardContent className="px-2 py-1 w-80" align="start">
            {createAgentsLang.prompt}
          </HoverCardContent>
        </HoverCard>
      </Label>
      <div
        id="prompt"
        dangerouslySetInnerHTML={{ __html: content }}
        // @ts-ignore
        // placeholder="Write your prompt here"
        contentEditable={true}
        ref={promptRef}
        suppressContentEditableWarning={true}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        onPaste={handlePaste}
        className={cn(
          'min-h-[70px] sp max-h-[200px] overflow-hidden overflow-y-auto scrollbar w-full rounded-md border border-stroke-card transition bg-background-main px-3 py-2 text-sm shadow-sm placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50',
          !hasPromt &&
            hasPromt !== undefined &&
            'border-red-500 focus-visible:ring-red-500',
        )}
        data-placeholder="Write your prompt here"
      ></div>
      {!hasPromt && hasPromt !== undefined && (
        <span className="text-xs text-red-500">This field is required</span>
      )}
      <div className="flex items-center w-full gap-2">
        <Button
          id="add-user-input-button"
          type="button"
          variant="outline"
          className="w-40 border-stroke-card"
          onClick={handleAddUserInput}
          disabled={agentStatus !== 'Success' && isEditMode}
        >
          <div className="flex items-center gap-2">
            <PlusIcon />
            Add User Input
          </div>
        </Button>
        <HoverCard>
          <HoverCardTrigger asChild>
            <div>
              <InfoCircleFilled
                height={16}
                width={16}
                color="#033158"
                className="cursor-pointer"
              />
            </div>
          </HoverCardTrigger>
          <HoverCardContent className="px-2 py-1 w-80" align="start">
            {createAgentsLang.userInput}
          </HoverCardContent>
        </HoverCard>
      </div>
    </div>
  );
};

export default ContentEditable;
