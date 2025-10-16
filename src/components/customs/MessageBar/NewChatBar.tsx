/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable radix */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { CONTENT_ITEMS } from '@/lib/lang/focusContentLang';
import { homeLang } from '@/lib/lang/homeLang';
import { MessageType } from '@/lib/typings/IBebotChatHistory';
import { HandleQueryType } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { PiArrowBendDownRightDuotone } from 'react-icons/pi';
import { useSearchParams } from 'react-router-dom';
import SendButtonGroup from './SendButtonGroup';
import SourceButtonGroup from './SourceButtonGroup';

interface ChatBarProps {
  handleQuery: ({
    file_id,
    chat_room_id,
    isGenerateImage,
    mode,
    message,
    agent_name,
  }: HandleQueryType) => void;
  setMessages: React.Dispatch<React.SetStateAction<MessageType[]>>;
  id: string;
  refetch: () => void;
  // refetchChatroom: () => void;
  messages?: MessageType[];
  disableMessageBar?: boolean;
  chatroomData?: any;
  selectedText?: string;
  onClearSelectedText?: () => void;
}

const NewChatBar = ({
  handleQuery,
  setMessages,
  id,
  refetch,
  messages,
  disableMessageBar,
  // refetchChatroom,
  chatroomData,
  selectedText,
  onClearSelectedText,
}: ChatBarProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [searchParams] = useSearchParams();
  const chatroomIdFromParams = searchParams.get('rid');
  const fileIdFromParams = searchParams.get('fileId');
  const selectedFocus = searchParams.get('source');

  const { multipleFileId } = useFileStore();
  const { fileList } = useFileStore();
  const { currentRoomId, setCurrentChatId, isSuggestReply } =
    useChatroomStore();
  const {
    defaultQuery,
    isDoneGeneratingActivity,
    isMessageBarFocused,
    setIsMessageBarFocused,
    selectedText: storeSelectedText,
    setSelectedText: setStoreSelectedText,
  } = useChatStore([
    'defaultQuery',
    'isDoneGeneratingActivity',
    'isMessageBarFocused',
    'setIsMessageBarFocused',
    'selectedText',
    'setSelectedText',
  ]);

  const {
    useImageGenerator,
    selectedSearchSource,
    setSelectedSearchSource,
    generateImage,
  } = useMainStore([
    'setShowFilesSidebar',
    'useImageGenerator',
    'selectedSearchSource',
    'setSelectedSearchSource',
    'generateImage',
  ]);

  const [userQuery, setUserQuery] = useState('');
  const [activeChatroomId, setActiveChatroomId] = useState<string | null>(null);
  const [hasSelectedText, setHasSelectedText] = useState(false);
  const [isExplainMode, setIsExplainMode] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );

  // Determine if we should show minimal UI (only mic and send button)
  const isMinimalMode = hasSelectedText;

  // Determine if we should show expanded UI
  const shouldExpand =
    isMessageBarFocused || hasSelectedText || userQuery.trim() !== '';

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      if (userQuery.trim() === '') {
        textareaRef.current.style.height = 'auto';
        return;
      }

      textareaRef.current.style.height = 'auto';
      const maxHeight = 84; // Max height for 4 lines (21px line-height × 4)
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';
    }
  };

  // Main handler for sending messages
  const handleSend = async () => {
    if (isDoneGeneratingActivity || disableMessageBar) return;

    if (userQuery.trim()) {
      let messageToSend = userQuery;

      // If we have selected text (Ask Salina mode), format the message with context
      if (hasSelectedText && (selectedText || storeSelectedText)) {
        const contextText = selectedText || storeSelectedText;
        const cleanedContextText = contextText
          .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
          .trim(); // Remove leading/trailing whitespace

        // Format the message with the selected text as context using blockquote syntax
        messageToSend = `${userQuery}\n\n> ${cleanedContextText}`;
      }

      setUserQuery(userQuery);

      // Prepare the display message for UI (includes quoted text if present)
      let displayMessage = userQuery;
      if (hasSelectedText && (selectedText || storeSelectedText)) {
        const contextText = selectedText || storeSelectedText;
        const cleanedContextText = contextText.replace(/\s+/g, ' ').trim();

        // Format for UI display with blockquote-style presentation
        displayMessage = `${userQuery}\n\n> ${cleanedContextText}`;
      }

      if (messages && messages.length === 1 && messages[0].id === '0') {
        setMessages([
          {
            id: '0',
            message: displayMessage, // Show formatted message with context in UI
            type: 'user',
            feedback: null,
            file:
              fileList.length > 0
                ? [
                    {
                      file_name: fileList[0].name,
                      file_size: fileList[0].size,
                      file_type: fileList[0].type,
                    },
                  ]
                : undefined,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: prev.length.toString(),
            message: displayMessage, // Show formatted message with context in UI
            type: 'user',
            feedback: null,
            file:
              fileList.length > 0
                ? [
                    {
                      file_name: fileList[0].name,
                      file_size: fileList[0].size,
                      file_type: fileList[0].type,
                    },
                  ]
                : undefined,
          },
        ]);
      }

      handleQuery({
        file_id: (multipleFileId as string) || fileIdFromParams!,
        chat_room_id: (currentRoomId as string) || activeChatroomId!,
        isGenerateImage:
          (useImageGenerator as boolean) || (generateImage as boolean),
        message: messageToSend, // Send the formatted message with context
        is_suggest_reply: isSuggestReply,
      });
    }

    // Clear selected text and reset UI state when sending
    setUserQuery('');
    setHasSelectedText(false);
    setStoreSelectedText('');
    setIsMessageBarFocused(false);
    setIsExplainMode(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.blur();
    }
  };

  // Textarea handlers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserQuery(e.target.value);
  };

  const setUserMessageFromMicFn = (message: string) => {
    setUserQuery((prevQuery) =>
      prevQuery ? `${prevQuery} ${message}` : message,
    );
  };

  const handleFocus = () => {
    setIsMessageBarFocused(true);
  };

  const handleBlur = () => {
    // Small delay to allow for clicks on buttons to close the chatbar
    setTimeout(() => {
      if (userQuery.trim() === '' && !isMessageBarFocused && !hasSelectedText) {
        setIsMessageBarFocused(false);
      }
    }, 150);
  };

  const handleClearSelectedText = () => {
    setHasSelectedText(false);
    setStoreSelectedText(''); // Clear from store
    if (onClearSelectedText) {
      onClearSelectedText();
    }
    // If no query and no selected text, close the message bar
    if (userQuery.trim() === '') {
      setIsMessageBarFocused(false);
    }
  };

  // Handle outside clicks to close the chatbar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;

      // Check if click is on popover/dropdown/dialog content
      const isPopoverClick =
        target.closest('#source-button-group-chat') ||
        target.closest('#send-button-group-chat') ||
        target.closest('#attachments-dropdown-menu-chat') ||
        target.closest('#more-options-dropdown-menu-chat') ||
        target.closest('#select-model-content-chat') ||
        target.closest('#select-model-chat') ||
        target.closest('[role="dialog"]') ||
        target.closest('[role="combobox"]') ||
        target.closest('[data-state="open"]');

      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        !isPopoverClick
      ) {
        setTimeout(() => {
          if (userQuery.trim() === '' && !hasSelectedText) {
            setIsMessageBarFocused(false);
          }
        }, 100);
      }
    };

    document.addEventListener('pointerdown', handleClickOutside);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
    };
  }, [userQuery]);

  useEffect(() => {
    setCurrentChatId(id);
  }, [id]);

  useEffect(() => {
    setUserQuery(defaultQuery.query);
    // When defaultQuery is set (from explain functionality), ensure the message bar is focused/expanded
    if (defaultQuery.query && defaultQuery.query.trim() !== '') {
      setIsMessageBarFocused(true);
      // Check if this is an explain query by looking for the explain pattern
      const isExplainQuery = defaultQuery.query.includes(
        'Explain the following text from the',
      );
      setIsExplainMode(isExplainQuery);
    } else {
      setIsExplainMode(false);
    }
  }, [defaultQuery]);

  useEffect(() => {
    const roomId = currentRoomId || chatroomIdFromParams;
    setActiveChatroomId(roomId);
  }, [currentRoomId, chatroomIdFromParams]);

  // Set the selected search source based on the selected focus from params
  useEffect(() => {
    if (selectedFocus) {
      const matchSource = CONTENT_ITEMS.find(
        (item) => item.key === selectedFocus,
      );

      if (
        matchSource &&
        (!selectedSearchSource || selectedSearchSource.key !== selectedFocus)
      ) {
        setSelectedSearchSource(matchSource);
      }
    }
  }, [selectedFocus]);

  // Auto-resize textarea on query change
  useEffect(() => {
    autoResizeTextarea();
  }, [userQuery]);

  // Handle selected text changes from store or props
  useEffect(() => {
    const textToUse = selectedText || storeSelectedText;
    if (textToUse && textToUse.trim()) {
      setHasSelectedText(true);
      setIsMessageBarFocused(true);
    } else {
      setHasSelectedText(false);
    }
  }, [selectedText, storeSelectedText]);

  return (
    <motion.div
      onClick={isExplainMode ? undefined : handleFocus}
      ref={containerRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={cn(
        'relative w-full min-w-full overflow-hidden rounded-2xl bg-message-bar-main shadow-messageBar transition-all duration-300 ease-in-out',
        (shouldExpand || isMicActive) && 'shadow-messageBarFocused',
        isExplainMode && 'cursor-not-allowed opacity-90',
      )}
    >
      <div
        className={cn(
          'p-4 transition-all duration-300 ease-in-out',
          shouldExpand && !hasSelectedText && 'mb-[2rem] space-y-4',
          hasSelectedText && 'space-y-4',
        )}
      >
        {/* Selected Text Quote Section */}
        <AnimatePresence>
          {hasSelectedText && (selectedText || storeSelectedText) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="rounded-xl bg-stroke-main p-3"
            >
              <div className="grid grid-cols-[auto_1fr_auto] items-start gap-3">
                {/* Column 1: Arrow Icon */}
                <div className="flex items-center justify-center pt-1">
                  <PiArrowBendDownRightDuotone className="h-4 w-4 text-text-paragraph" />
                </div>

                {/* Column 2: Text Content */}
                <div className="min-w-0">
                  <p
                    className="text-sm leading-relaxed text-text-paragraph"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {selectedText || storeSelectedText}
                  </p>
                </div>

                {/* Column 3: Close Button */}
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={handleClearSelectedText}
                    className="flex-shrink-0 rounded-full p-1 transition-colors hover:bg-hover-main"
                    aria-label="Clear selected text"
                  >
                    <Icon.Close className="h-4 w-4 text-text-paragraph" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="relative flex h-full w-full flex-1 flex-col justify-between"
          onClick={isExplainMode ? undefined : handleFocus}
        >
          <div className="flex items-center justify-between">
            <textarea
              id="query-bar-textarea-chat"
              maxLength={54000}
              ref={textareaRef}
              value={userQuery}
              onChange={handleQueryChange}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              readOnly={isExplainMode}
              disabled={isExplainMode}
              placeholder={
                hasSelectedText
                  ? 'Ask about the selected text...'
                  : homeLang.placeholders.searchBar
              }
              rows={1}
              className={cn(
                'scrollbar flex min-h-0 w-full resize-none items-center justify-between overflow-x-hidden rounded-md border-0 bg-transparent text-sm leading-[1.5] text-text-paragraph placeholder-placeholder-dark focus:outline-none focus:ring-0 focus:ring-offset-0',
                shouldExpand && !hasSelectedText && 'min-h-[3rem]',
                isExplainMode && 'cursor-not-allowed opacity-75',
                isMicActive && 'pointer-events-none opacity-50',
              )}
            />
          </div>
        </div>
      </div>

      <div
        className={cn(
          'absolute bottom-0 right-0 flex h-[2.1rem] w-fit translate-y-[-30%] items-center px-4',
          // Only show full width and justify-between when NOT in minimal mode AND expanded
          !isMinimalMode && shouldExpand && 'w-full justify-between',
          // In minimal mode, always justify-end
          isMinimalMode && 'justify-end',
        )}
      >
        {/* Only show SourceButtonGroup when NOT in minimal mode */}
        <AnimatePresence>
          {!isMinimalMode && shouldExpand && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: isMicActive ? 0.6 : 1,
                y: 0,
                scale: isMicActive ? 0.95 : 1,
              }}
              exit={{
                opacity: 0,
                y: 20,
                transition: { duration: 0.1 },
              }}
              transition={{
                duration: isMicActive ? 0.25 : 0.1,
                ease: isMicActive ? [0.4, 0, 0.2, 1] : 'easeInOut',
                delay: isMicActive ? 0 : 0.1,
              }}
              className={cn('', isMicActive && 'pointer-events-none')}
            >
              <SourceButtonGroup
                selectedSearchSource={selectedSearchSource}
                fileList={fileList}
                chatroomIdFromParams={chatroomIdFromParams}
                disableMessageBar={
                  (disableMessageBar ?? false) || isExplainMode
                }
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-shrink-0 items-center justify-center">
          <SendButtonGroup
            isCreatingChatroom={false}
            handleSend={handleSend}
            query={userQuery}
            fileList={fileList}
            isExpanded={shouldExpand}
            disableMessageBar={(disableMessageBar ?? false) || isExplainMode}
            id={id}
            refetch={refetch}
            isMicActive={isMicActive}
            mediaRecorder={mediaRecorder}
            setIsMicActive={setIsMicActive}
            setMediaRecorder={setMediaRecorder}
            chatroomData={chatroomData}
            minimal={isMinimalMode}
            handleSetUserMessageFromMic={(message) => {
              setUserMessageFromMicFn(message);
            }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default NewChatBar;
