// import { Button } from '@/components/ui'; // Not needed anymore
import Icon from '@/assets/icons/Icon';
import { useTheme } from '@/components/ui/theme-provider';
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useState } from 'react';
import { createPortal, unstable_batchedUpdates } from 'react-dom';
import { BsChatDots } from 'react-icons/bs';
import { TiLightbulb } from 'react-icons/ti';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

interface ExplainPopoverProps {
  selectedText: string;
  rect: DOMRect | null;
  containerElement: Element | null;
  onExplain: (text: string) => void;
  onClose: () => void;
  isChatVisible?: boolean;
  onDirectQuery?: (text: string) => void;
  onAskSalina?: (text: string) => void;
  isLoading?: boolean;
  onGetWordIds?: () => {
    words: TranscribeWord[];
    containerId: string;
    containerType: 'paragraph' | 'closecaption' | 'sentence';
  } | null;
  isRefetchComplete?: boolean;
}

const ExplainPopover = ({
  selectedText,
  rect,
  containerElement,
  onExplain,
  onClose,
  isChatVisible = false,
  onDirectQuery,
  onAskSalina,
  isLoading = false,
  onGetWordIds,
  isRefetchComplete = true,
}: ExplainPopoverProps) => {
  const { setSelectedText } = useChatStore(['setSelectedText']);
  const {
    setShowChatroom,
    activeSidePannel,
    setActiveSidePannel,
    setOpenChangeLanguageModal,
    setSelectedTextData,
    isTranscriptEditing,
    isTranslationsEditing,
  } = transcribeStore([
    'setShowChatroom',
    'activeSidePannel',
    'setActiveSidePannel',
    'setOpenChangeLanguageModal',
    'setSelectedTextData',
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);

  const { theme } = useTheme();

  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [storedText, setStoredText] = useState<string>('');
  const [storedRect, setStoredRect] = useState<DOMRect | null>(null);
  const [storedContainer, setStoredContainer] = useState<Element | null>(null);
  const [isTranslatedContainer, setIsTranslatedContainer] =
    useState<boolean>(false);

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  const handleExplain = () => {
    // Use stored text in case the original selection was cleared
    const textToExplain = storedText || selectedText;

    // If chat is already visible and direct query handler is provided, use it
    if (isChatVisible && onDirectQuery) {
      onDirectQuery(textToExplain);
    } else {
      // For explain functionality, we want to set chat as the only active panel
      // This replaces any currently active panels (video, notes, etc.) with just chat
      setActiveSidePannel(['chat']);
      setShowChatroom(true);

      // Small delay to ensure UI state has settled before triggering the query
      // This prevents the defaultQuery effect from being interrupted by subsequent re-renders
      setTimeout(() => {
        onExplain(textToExplain);
      }, 0);
    }

    handleClose();
  };

  const handleAskSalina = () => {
    // Use stored text in case the original selection was cleared
    const textToAsk = storedText || selectedText;

    // If chat is already visible, just set the selected text and close popover
    if (isChatVisible) {
      // Set the selected text in the chat store for the NewChatBar to use
      setSelectedText(textToAsk);
      // Chat is already open, just set selected text for NewChatBar
      handleClose();
      return;
    }

    // Chat is not visible, so we need to open it
    // CRITICAL: Use unstable_batchedUpdates to prevent multiple re-render cycles
    unstable_batchedUpdates(() => {
      // Set the selected text in the chat store for the NewChatBar to use
      setSelectedText(textToAsk);

      // For Ask Salina functionality, we want to replace video with chat (same as Explain)
      // Remove video and set chat as the only active panel
      const newActivePanels = activeSidePannel.filter(
        (panel) => panel !== 'video',
      );
      if (!newActivePanels.includes('chat')) {
        newActivePanels.push('chat');
      }

      // Batch all state updates to prevent separate re-render cycles
      setActiveSidePannel(newActivePanels);
      setShowChatroom(true);
    });

    // Small delay to ensure UI state has settled before calling additional handlers
    setTimeout(() => {
      // Call the Ask Salina handler if provided
      if (onAskSalina) {
        onAskSalina(textToAsk);
      }
    }, 0);

    handleClose();
  };

  // function to check if the container is in a translated area
  // for paragraphs and closecaptions, check the id
  // for sentences, check if the selection is inside a bg-background-translated element
  const checkIfTranslated = (containerToUse: Element) => {
    let isInTranslatedArea = false;
    if (containerToUse.classList?.contains('bg-background-translated')) {
      isInTranslatedArea = true;
    } else {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const selectedElement = range.commonAncestorContainer;
        const elementToCheck =
          selectedElement.nodeType === Node.TEXT_NODE
            ? selectedElement.parentElement
            : (selectedElement as Element);
        const closestTranslated = elementToCheck?.closest(
          '.bg-background-translated',
        );
        isInTranslatedArea = closestTranslated !== null;
      }
    }
    return isInTranslatedArea;
  };

  useEffect(() => {
    // Function to calculate popover position relative to the container
    const calculatePosition = () => {
      const rectToUse = rect || storedRect;
      const containerToUse = containerElement || storedContainer;

      if (!rectToUse || !containerToUse) return { top: 0, left: 0 };

      // Check if this is a translated container (transcript or close caption)
      const isInTranslatedArea = checkIfTranslated(containerToUse);

      const isTranslatedCont =
        containerToUse.id?.includes('single-translated-paragraph-container') ||
        containerToUse.id?.includes(
          'single-translated-closecaption-container',
        ) ||
        isInTranslatedArea;

      // Get container's bounding rect to calculate relative positioning
      const containerRect = containerToUse.getBoundingClientRect();

      // Calculate position relative to the container element, accounting for scroll
      let relativeTop =
        rectToUse.bottom - containerRect.top + containerToUse.scrollTop + 8; // Position below selection with margin
      const relativeLeft =
        rectToUse.left - containerRect.left + containerToUse.scrollLeft; // Align with left edge of selection

      // For translated containers, adjust positioning to account for different padding/layout
      if (isTranslatedCont) {
        // Account for the padding and italic styling differences
        relativeTop += 4; // Small additional offset for translated containers
      }

      // Boundary checking relative to container
      const popoverWidth = 220; // Approximate width of both buttons with gap

      const top = relativeTop;
      let left = relativeLeft;

      // Prevent going off the left edge of container
      if (left < 8) {
        left = 8;
      }

      // Prevent going off the right edge of container
      const containerWidth = containerToUse.clientWidth;
      if (left + popoverWidth > containerWidth - 8) {
        left = containerWidth - popoverWidth - 8;
      }

      // Always keep it below the selection - don't reposition above

      return { top, left };
    };

    if (selectedText && rect && containerElement) {
      // Store the text, rect, and container immediately when we receive them
      setStoredText(selectedText);
      setStoredRect(rect);
      setStoredContainer(containerElement);
      setIsVisible(true);

      // Check if this is a translated container
      const isInTranslatedArea = checkIfTranslated(containerElement);

      const isTranslated =
        containerElement.id?.includes(
          'single-translated-paragraph-container',
        ) ||
        containerElement.id?.includes(
          'single-translated-closecaption-container',
        ) ||
        isInTranslatedArea;
      setIsTranslatedContainer(isTranslated);

      const newPosition = calculatePosition();
      setPosition(newPosition);
    } else if (!selectedText && !rect && isVisible) {
      // Keep visible even if selection is cleared, but only if we have stored text
      if (!storedText) {
        setIsVisible(false);
      }
    }
  }, [
    selectedText,
    rect,
    containerElement,
    isVisible,
    storedText,
    storedRect,
    storedContainer,
  ]);

  // Update position on scroll
  useEffect(() => {
    if (!isVisible || !storedRect || !storedContainer) {
      return;
    }

    const updatePosition = () => {
      // Recalculate position based on current scroll position
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const isInTranslatedArea = checkIfTranslated(storedContainer);

        const isTranslatedCont =
          storedContainer?.id?.includes(
            'single-translated-paragraph-container',
          ) ||
          storedContainer?.id?.includes(
            'single-translated-closecaption-container',
          ) ||
          isInTranslatedArea;

        // Get fresh bounding rect from current selection
        const currentRect = selection.getRangeAt(0).getBoundingClientRect();
        const containerRect = storedContainer.getBoundingClientRect();

        // Calculate relative position to container, accounting for scroll
        let relativeTop =
          currentRect.bottom -
          containerRect.top +
          storedContainer.scrollTop +
          8;
        const relativeLeft =
          currentRect.left - containerRect.left + storedContainer.scrollLeft;

        // For translated containers, adjust positioning to account for different padding/layout
        if (isTranslatedCont) {
          // Account for the padding and italic styling differences
          relativeTop += 4; // Small additional offset for translated containers
        }

        const newPosition = {
          top: relativeTop,
          left: relativeLeft,
        };

        // Apply boundary checking relative to container
        const popoverWidth = 220;
        const containerWidth = storedContainer.clientWidth;

        if (newPosition.left < 8) {
          newPosition.left = 0;
        }
        if (newPosition.left + popoverWidth > containerWidth - 8) {
          newPosition.left = containerWidth - popoverWidth - 8;
        }
        // Always keep it below the selection - don't reposition above

        setPosition(newPosition);
      }
    };

    // Listen for scroll events on the document and the transcript container
    const handleScroll = () => {
      updatePosition();
    };

    // Add event listeners
    document.addEventListener('scroll', handleScroll, true); // Use capture to catch all scroll events
    window.addEventListener('scroll', handleScroll);

    // Cleanup function
    // eslint-disable-next-line consistent-return
    return () => {
      document.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isVisible, storedRect, storedContainer]);

  // Allow rendering if we have stored text, even if original selection is cleared
  if ((!selectedText && !storedText) || (!rect && !storedRect) || !isVisible) {
    return null;
  }

  // hide popover if transcript or translations are editing
  if (isTranscriptEditing || isTranslationsEditing) {
    return null;
  }

  const containerToUse = containerElement || storedContainer;

  if (!containerToUse) {
    return null;
  }

  // Create popover content
  const popoverContent = (
    <div
      className="pointer-events-auto absolute z-[110]"
      style={{
        top: position.top,
        left: position.left,
      }}
    >
      {/* Button group container with connected buttons */}
      <div
        className={cn(
          'inline-flex overflow-hidden rounded-lg border border-stroke-main bg-audio-visualizer p-1 shadow-lg',
          theme !== 'light' && 'border-audio-visualizer',
        )}
      >
        {/* Reprocess Button */}
        {!isTranslatedContainer && (
          <TooltipWrapper
            content={
              !isRefetchComplete
                ? 'Please wait for sentences to finish loading'
                : 'Select a word to enable reprocessing'
            }
            hidden={
              !onGetWordIds ||
              ((onGetWordIds()?.words?.length ?? 0) > 0 && isRefetchComplete) ||
              isLoading
            }
            side="top"
            contentClassname="text-xs"
          >
            <button
              type="button"
              disabled={
                isLoading ||
                !isRefetchComplete ||
                (onGetWordIds && (onGetWordIds()?.words?.length ?? 0) === 0)
              }
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!isLoading && isRefetchComplete && onGetWordIds) {
                  const wordData = onGetWordIds();
                  if (wordData?.words?.length && wordData.words.length > 0) {
                    setSelectedTextData({
                      words: wordData.words,
                      containerId: wordData.containerId,
                      containerType: wordData.containerType,
                      selectedText: storedText || selectedText,
                    });
                    setOpenChangeLanguageModal(true);
                    handleClose();
                  }
                }
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className={cn(
                'flex items-center gap-1.5 rounded-[4px] px-3 py-2 text-text-paragraph transition-colors duration-200',
                'whitespace-nowrap text-sm font-medium',
                'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950',
                !isLoading &&
                  isRefetchComplete &&
                  onGetWordIds &&
                  (onGetWordIds()?.words?.length ?? 0) > 0 &&
                  'hover:bg-hover-main',
                (isLoading ||
                  !isRefetchComplete ||
                  (onGetWordIds &&
                    (onGetWordIds()?.words?.length ?? 0) === 0)) &&
                  'cursor-not-allowed opacity-50',
              )}
            >
              <Icon.Reload className="size-4" />
              <span className="text-sm font-medium">Reprocess</span>
            </button>
          </TooltipWrapper>
        )}

        {/* Ask Salina Button - positioned on the left */}
        <button
          type="button"
          disabled={isLoading}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isLoading) {
              handleAskSalina();
            }
          }}
          onMouseDown={(e) => {
            // Prevent the mouse down from clearing the selection
            e.preventDefault();
            e.stopPropagation();
          }}
          className={cn(
            'flex items-center gap-1.5 rounded-[4px] px-3 py-2 text-text-paragraph transition-colors duration-200',
            'whitespace-nowrap border-stroke-card text-sm font-medium',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950',
            !isLoading && 'hover:bg-hover-main',
            isLoading && 'cursor-not-allowed opacity-50',
          )}
        >
          <BsChatDots className="h-4 w-4" />
          <span className="text-sm font-medium">Ask Salina</span>
        </button>

        {/* Explain Button - positioned on the right */}
        <button
          type="button"
          disabled={isLoading}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isLoading) {
              handleExplain();
            }
          }}
          onMouseDown={(e) => {
            // Prevent the mouse down from clearing the selection
            e.preventDefault();
            e.stopPropagation();
          }}
          className={cn(
            'flex items-center gap-1.5 rounded-[4px] px-3 py-2 text-text-paragraph transition-colors duration-200',
            'whitespace-nowrap text-sm font-medium',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950',
            !isLoading && 'hover:bg-hover-main',
            isLoading && 'cursor-not-allowed opacity-50',
          )}
        >
          <TiLightbulb className="h-4 w-4" />
          <span className="text-sm font-medium">Explain</span>
        </button>
      </div>
    </div>
  );

  // Render the popover as a portal within the container element
  return createPortal(popoverContent, containerToUse as Element);
};

export default ExplainPopover;
