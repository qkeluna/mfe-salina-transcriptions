/* eslint-disable no-underscore-dangle */
import { TranscribeWord } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

interface UseExplainSalinaOptions {
  /**
   * CSS selector for identifying container elements that support text selection
   * Default: '[id^="single-closecaption-container-"], [id^="single-translated-closecaption-container-"]'
   */
  containerSelector?: string;
  /**
   * The content type being explained (used in the query)
   * Default: 'transcript'
   */
  contentType?: 'transcript' | 'close caption' | 'sentence';
  /**
   * Delay in milliseconds before showing the explain popover
   * Default: 300
   */
  popoverDelay?: number;
}

interface UseExplainSalinaReturn {
  // Text selection state
  selectedText: string;
  selectionRect: DOMRect | null;
  selectionContainer: Element | null;
  showExplainPopover: boolean;

  // Event handlers
  handleTextSelection: () => void;
  handleExplain: (text: string) => void;
  handleDirectQuery: (text: string) => void;
  handlePopoverClose: () => void;
  handleGetWordIds: () => {
    words: TranscribeWord[];
    containerId: string;
    containerType: 'paragraph' | 'closecaption' | 'sentence';
  } | null;

  // Chat state
  isChatVisible: boolean;
  isBotTyping: boolean;

  // Cleanup
  cleanup: () => void;
}

/**
 * Custom hook for handling text selection and explain functionality across different transcript components
 *
 * This hook provides a unified interface for:
 * - Text selection detection within specific containers
 * - Explain popover management
 * - Chat UI integration
 * - Direct query handling when chat is already visible
 *
 * @param options Configuration options for the hook
 * @returns Object with all necessary handlers and state for explain functionality
 */
export const useExplainSalina = (
  options: UseExplainSalinaOptions = {},
): UseExplainSalinaReturn => {
  const {
    containerSelector = '[id^="single-closecaption-container-"], [id^="single-translated-closecaption-container-"]',
    contentType = 'transcript',
    popoverDelay = 300,
  } = options;

  // Text selection state
  const [selectedText, setSelectedText] = useState<string>('');
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);
  const [selectionContainer, setSelectionContainer] = useState<Element | null>(
    null,
  );
  const [showExplainPopover, setShowExplainPopover] = useState<boolean>(false);
  const selectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Get current route and params for chat state detection
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const chatRoomId = searchParams.get('rid') || searchParams.get('roomId');
  const fileId = searchParams.get('fileId');

  // Store hooks
  const {
    setShowChatroom,
    activeSidePannel,
    showChatroom,
    setActiveSidePannel,
    closeCaptionDetails,
  } = transcribeStore([
    'setShowChatroom',
    'activeSidePannel',
    'showChatroom',
    'setActiveSidePannel',
    'closeCaptionDetails',
  ]);

  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const { sentencesDetails } = useIdiomsStore(['sentencesDetails']);

  const { setDefaultQuery, isBotTyping } = useChatStore([
    'setDefaultQuery',
    'isBotTyping',
  ]);

  // Handle popover close - defined first to avoid circular dependencies
  const handlePopoverClose = useCallback(() => {
    // Clear any pending timeout
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
      selectionTimeoutRef.current = null;
    }

    setSelectedText('');
    setSelectionRect(null);
    setSelectionContainer(null);
    setShowExplainPopover(false);

    // Clear the selection
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
  }, []);

  // Handle text selection within specified containers
  const handleTextSelection = useCallback(() => {
    // Clear any existing timeout
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
      selectionTimeoutRef.current = null;
    }

    // Hide the popover immediately while user is still selecting
    setShowExplainPopover(false);

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      setSelectedText('');
      setSelectionRect(null);
      setSelectionContainer(null);
      return;
    }

    const selectedTextContent = selection.toString().trim();
    if (!selectedTextContent) {
      setSelectedText('');
      setSelectionRect(null);
      setSelectionContainer(null);
      return;
    }

    // Check if the selection is within a supported container
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const targetContainer = (
      container.nodeType === Node.TEXT_NODE
        ? container.parentElement
        : (container as Element)
    )?.closest(containerSelector);

    if (!targetContainer) {
      setSelectedText('');
      setSelectionRect(null);
      setSelectionContainer(null);
      return;
    }

    // Get the bounding rect of the selection
    const rect = range.getBoundingClientRect();

    // Store the selection data immediately
    setSelectedText(selectedTextContent);
    setSelectionRect(rect);
    setSelectionContainer(targetContainer);

    // Delay showing the popover to ensure user has finished selecting
    selectionTimeoutRef.current = setTimeout(() => {
      setShowExplainPopover(true);
    }, popoverDelay);
  }, [containerSelector, popoverDelay]);

  // Handle explain action - opens chat and sets query
  const handleExplain = useCallback(
    (text: string) => {
      // Prevent new explain requests if bot is currently typing
      if (isBotTyping) {
        return;
      }

      // Trigger the chat UI to show - using both methods to ensure compatibility
      // For VideoTranscription route (uses activeSidePannel)
      // For explain functionality, we want to set chat as the only active panel
      // This replaces any currently active panels (video, notes, etc.) with just chat
      setActiveSidePannel(['chat']);

      // For Transcription route (uses showChatroom)
      setShowChatroom(true);

      // Clean the selected text by removing excessive whitespace and line breaks
      const cleanedText = text
        .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
        .trim(); // Remove leading/trailing whitespace

      // Create an explain query with the cleaned selected text formatted as a blockquote
      const explainQuery = `Explain the following text from the ${contentType}:\n\n> ${cleanedText}`;

      // Small delay to ensure UI state has settled before triggering the query
      // This prevents the defaultQuery effect from being interrupted by subsequent re-renders
      setTimeout(() => {
        // Set the default query in the chat store to trigger the API call
        setDefaultQuery({
          query: explainQuery,
          aiSearch: false, // Use file-based search since we're explaining content
        });
      }, 0);

      // Close the popover after handling the explain action
      handlePopoverClose();
    },
    [
      isBotTyping,
      setActiveSidePannel,
      setShowChatroom,
      contentType,
      setDefaultQuery,
      handlePopoverClose,
    ],
  );

  // Check if TranscriptChat UI is currently visible
  const isChatVisible = useMemo(() => {
    // For VideoTranscription route (includes closecaption, transcription paths under /transcriptions/)
    if (pathname.includes('/transcriptions/')) {
      return activeSidePannel.includes('chat');
    }
    // For Transcription route (/transcription), check showChatroom
    return showChatroom;
  }, [pathname, activeSidePannel, showChatroom]);

  // Handle direct query when chat is already visible
  const handleDirectQuery = useCallback(
    (text: string) => {
      // Prevent new explain requests if bot is currently typing
      if (isBotTyping) {
        return;
      }

      // For components that need chatRoomId and fileId validation
      if (contentType === 'close caption' && (!chatRoomId || !fileId)) {
        // Fallback to regular explain behavior if missing required params
        handleExplain(text);
        return;
      }

      // Clean the selected text by removing excessive whitespace and line breaks
      const cleanedText = text
        .replace(/\s+/g, ' ') // Replace multiple whitespace characters with single space
        .trim(); // Remove leading/trailing whitespace

      // Create an explain query with the cleaned selected text formatted as a blockquote
      const explainQuery = `Explain the following text from the ${contentType}:\n\n> ${cleanedText}`;

      // Set the default query in the chat store to trigger the API call
      setDefaultQuery({
        query: explainQuery,
        aiSearch: false, // Use file-based search since we're explaining content
      });

      // Close the popover after handling the direct query
      handlePopoverClose();
    },
    [
      chatRoomId,
      fileId,
      setDefaultQuery,
      contentType,
      handleExplain,
      isBotTyping,
      handlePopoverClose,
    ],
  );

  // helper function to get container type and ID from container
  const getContainerTypeAndId = useCallback((containerElement: Element) => {
    let containerId = '';
    let containerType: 'paragraph' | 'closecaption' | 'sentence' = 'paragraph';

    const containerIdAttr = containerElement.id;
    if (containerIdAttr) {
      if (containerIdAttr.includes('single-paragraph-container-')) {
        containerType = 'paragraph';
        containerId = containerIdAttr.replace(
          'single-paragraph-container-',
          '',
        );
      } else if (
        containerIdAttr.includes('single-translated-paragraph-container-')
      ) {
        containerType = 'paragraph';
        containerId = containerIdAttr.replace(
          'single-translated-paragraph-container-',
          '',
        );
      } else if (containerIdAttr.includes('single-closecaption-container-')) {
        containerType = 'closecaption';
        containerId = containerIdAttr.replace(
          'single-closecaption-container-',
          '',
        );
      } else if (
        containerIdAttr.includes('single-translated-closecaption-container-')
      ) {
        containerType = 'closecaption';
        containerId = containerIdAttr.replace(
          'single-translated-closecaption-container-',
          '',
        );
      } else if (containerIdAttr.match(/^\d{2}:\d{2}:\d{2}\.\d{3}$/)) {
        containerType = 'sentence';
        containerId = containerIdAttr;
      }
    }

    // fallback to sentence if no container ID is found
    if (!containerId) {
      let currentElement: Element | null = containerElement;
      while (currentElement && currentElement !== document.body) {
        const elementId = currentElement.id;
        if (elementId && elementId.match(/^\d{2}:\d{2}:\d{2}\.\d{3}$/)) {
          containerType = 'sentence';
          containerId = elementId;
          break;
        }
        currentElement = currentElement.parentElement;
      }
    }

    return { containerType, containerId };
  }, []);

  // retrieves word objects and container information from selected text
  const handleGetWordIds = useCallback(() => {
    if (!selectedText || !selectionContainer) {
      return null;
    }

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const selectedWords: TranscribeWord[] = [];

    try {
      const { containerType, containerId } =
        getContainerTypeAndId(selectionContainer);

      // get data source based on container type
      let wordsArray: TranscribeWord[] = [];
      if (containerType === 'paragraph') {
        const paragraph = transcriptByParagraphs.find(
          (p) => p._id === containerId,
        );
        wordsArray = paragraph?.words || [];
      } else if (containerType === 'closecaption') {
        const closecaption = closeCaptionDetails.find(
          (c) => c._id === containerId,
        );
        wordsArray = closecaption?.words || [];
      } else if (containerType === 'sentence') {
        const sentence = sentencesDetails.find(
          (s) => s.timestamp_start === containerId,
        );
        wordsArray = sentence?.words || [];
      }

      if (wordsArray.length === 0) {
        return {
          words: [],
          containerId,
          containerType,
        };
      }

      const selectedTextContent = selectedText.trim();

      // Find word elements within the selection range
      const walker = document.createTreeWalker(
        range.commonAncestorContainer,
        NodeFilter.SHOW_ELEMENT,
        {
          acceptNode: (node) => {
            if (node instanceof Element) {
              // Check if this element has a word-related ID
              const elementId = node.id;
              if (
                elementId &&
                (elementId.startsWith('text-id-') ||
                  elementId.includes('word-') ||
                  elementId.includes('timestamp-'))
              ) {
                // Check if this element is within the selection
                if (range.intersectsNode(node)) {
                  return NodeFilter.FILTER_ACCEPT;
                }
              }
            }
            return NodeFilter.FILTER_SKIP;
          },
        },
      );

      const selectedElementIds: string[] = [];
      let currentNode;
      // eslint-disable-next-line no-cond-assign
      while ((currentNode = walker.nextNode())) {
        if (currentNode instanceof Element) {
          const { id: elementId } = currentNode;
          if (elementId) {
            if (elementId.startsWith('text-id-')) {
              // For transcript words: text-id-{timestamp} or text-id-{word_segment_idx}
              const idValue = elementId.replace('text-id-', '');
              if (idValue && !selectedElementIds.includes(idValue)) {
                selectedElementIds.push(idValue);
              }
            } else if (elementId.includes('word-level-transcript-')) {
              // Extract timestamp from word-level-transcript-{timestamp}-{index}
              const parts = elementId.split('-');
              if (parts.length >= 4) {
                const timestamp = parts.slice(3, -1).join('-');
                if (timestamp && !selectedElementIds.includes(timestamp)) {
                  selectedElementIds.push(timestamp);
                }
              }
            }
          }
        }
      }

      // Match the selected element IDs with word objects
      // timestamp_start first, then word_segment_idx, then _id
      selectedElementIds.forEach((elementId) => {
        let matchedWord = wordsArray.find(
          (word) => word.timestamp_start === elementId,
        );

        if (!matchedWord) {
          matchedWord = wordsArray.find(
            (word) => word.word_segment_idx?.toString() === elementId,
          );
        }

        if (!matchedWord) {
          matchedWord = wordsArray.find(
            (word) => (word._id || word.word_id) === elementId,
          );
        }

        if (
          matchedWord &&
          !selectedWords.find(
            (w) =>
              (w._id || w.word_id) ===
              (matchedWord!._id || matchedWord!.word_id),
          )
        ) {
          selectedWords.push(matchedWord);
        }
      });

      // If no words found through element matching, try to match by text content
      if (selectedWords.length === 0) {
        const selectedTextWords = selectedTextContent
          .split(/\s+/)
          .filter((word) => word.length > 0);

        for (
          let i = 0;
          i <= wordsArray.length - selectedTextWords.length;
          i += 1
        ) {
          const potentialMatch = wordsArray.slice(
            i,
            i + selectedTextWords.length,
          );
          const potentialText = potentialMatch
            .map((word) => word.word || word.timestamp_text)
            .join(' ')
            .trim();

          if (
            potentialText.toLowerCase() === selectedTextContent.toLowerCase()
          ) {
            selectedWords.push(...potentialMatch);
            break;
          }
        }
      }

      return {
        words: selectedWords,
        containerId,
        containerType,
      };
    } catch (error) {
      console.error('Error retrieving word data:', error);
      return {
        words: [],
        containerId: '',
        containerType: 'paragraph' as const,
      };
    }
  }, [
    selectedText,
    selectionContainer,
    transcriptByParagraphs,
    closeCaptionDetails,
    sentencesDetails,
    getContainerTypeAndId,
  ]);

  // Cleanup function for timeouts
  const cleanup = useCallback(() => {
    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
      selectionTimeoutRef.current = null;
    }
  }, []);

  // Cleanup timeout on component unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    // State
    selectedText,
    selectionRect,
    selectionContainer,
    showExplainPopover,

    // Handlers
    handleTextSelection,
    handleExplain,
    handleDirectQuery,
    handlePopoverClose,
    handleGetWordIds,

    // Chat state
    isChatVisible,
    isBotTyping,

    // Cleanup
    cleanup,
  };
};

export default useExplainSalina;
