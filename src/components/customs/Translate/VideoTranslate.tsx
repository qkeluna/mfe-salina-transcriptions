/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable no-promise-executor-return */
/* eslint-disable @typescript-eslint/naming-convention */
import { useTheme } from '@/components/ui/theme-provider';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { TranslatedCloseCaption } from '@/lib/typings/salinaV2/ISalinaTranslated';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IoCloudDoneOutline } from 'react-icons/io5';
import CaptionSmallPills from '../CloseCaption/CaptionSmallPills';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';
import TranslatedWordRender from './TranslatedWord';

interface SingleTranscriptProps {
  data: TranslatedCloseCaption;
  active?: boolean;
  translatedData?: any[];
  makewithsalinaroute?: boolean;
  setIsTyping: (isTyping: boolean) => void;
  isTyping: boolean;
  segment_idx: number;
  mapedIdx: number;
}

const VideoSingleTranslate = ({
  data,
  active,
  translatedData,
  makewithsalinaroute,
  setIsTyping,
  isTyping,
  segment_idx,
  mapedIdx,
}: SingleTranscriptProps) => {
  const {
    timestamp_end,
    timestamp_start,
    timestamp_text,
    words: wordsArray,
  } = data;

  const { theme } = useTheme();

  const contentRef = useRef<string>(timestamp_text || '');

  const {
    selectedCCToShow,
    pendingEdits,
    addPendingEdit,
    isTranslationsEditing,
  } = transcribeStore([
    'selectedCCToShow',
    'pendingEdits',
    'addPendingEdit',
    'isTranslationsEditing',
  ]);

  const {
    scanTextForHighlights,
    renderHighlightedText,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('translated');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const [isEditing, setIsEditing] = useState(false);
  const [isTranslatedEditDisabled, setIsTranslatedEditDisabled] =
    useState(true);

  const [editInfo, setEditInfo] = useState({
    text: wordsArray?.map((word) => word.timestamp_text).join(' ') || ' ',
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
    htmlContent: '',
    isInProgress: false,
  });

  const latestPendingEdit = useMemo(() => {
    if (isTranslationsEditing) {
      const paragraphPendingEdits = pendingEdits[data._id!.toString()];
      return paragraphPendingEdits?.at(-1);
    }
  }, [pendingEdits, data._id, isTranslationsEditing]);

  const handleOnInputChange = (text: string, htmlContent: string) => {
    if (!isTyping) {
      setIsTyping(true);
    }

    const charactersPerLine = calculateCpl({ text });

    const startTimeInSec = timestampToSeconds(timestamp_start);
    const endTimeInSec = timestampToSeconds(timestamp_end);

    const wordsPerSec = calculateWps({
      text,
      endTimeInSec,
      startTimeInSec,
    });

    const wordsPerMin = calculateWpm({
      text,
      endTimeInSec,
      startTimeInSec,
    });

    const charactersPerSec = calculateCps({
      text,
      endTimeInSec,
      startTimeInSec,
    });

    const charactersPerMin = calculateCpm({
      text,
      endTimeInSec,
      startTimeInSec,
    });

    setEditInfo({
      wps: wordsPerSec,
      wpm: wordsPerMin,
      cps: charactersPerSec,
      cpm: charactersPerMin,
      cpl: charactersPerLine,
      text,
      htmlContent,
      isInProgress: true,
    });

    // Update our content ref to track the latest value
    contentRef.current = text;
  };

  const handleSave = async (plainText: string, htmlContent: string) => {
    if (data.isTemp) {
      const cleanedText = plainText
        .replace(/\n+$/, '')
        .replace(/\s+$/, '')
        .trim();

      setEditInfo((prev) => ({
        ...prev,
        text: cleanedText,
        htmlContent,
        isInProgress: false,
      }));

      const submitEvent = new CustomEvent('segmentTranslatedTextSubmit', {
        detail: {
          id: data._id,
          text: cleanedText,
        },
      });

      document.dispatchEvent(submitEvent);

      return;
    }

    const segmentUpdate = {
      segment_id: data._id!,
      timestamp_text: plainText,
      timestamp_start,
      timestamp_end,
      htmlContent,
      isInProgress: false,
    };

    setIsTyping(false);
    setIsEditing(false);
    contentRef.current = plainText;

    if (
      latestPendingEdit?.timestamp_text !== plainText &&
      segmentUpdate.timestamp_text.trim() !== ''
    ) {
      addPendingEdit(data._id!.toString(), segmentUpdate);
    }
  };

  // keydown event for submitting newly added translated caption
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!data.isTemp) return;

    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();

      const editableElement = document.querySelector(
        `#editable-closeCaption-translated-${data._id}`,
      )?.childNodes[0] as HTMLElement;

      if (editableElement) {
        const text = editableElement.innerText || '';
        const html = editableElement.innerHTML || '';

        handleSave(text, html);
      }
    }
  };

  // const renderWords = useMemo(() => {
  //   if (wordsArray && wordsArray.length > 0) {
  //     return wordsArray.map((textData: any, index: number) => {
  //       return (
  //         <p
  //           key={`word-${_id}-${index}`}
  //           className="inline-flex items-center justify-center"
  //         >
  //           <p className="inline-flex rounded-[4px] z-10 relative break-words ml-1 h-[1.2rem] text-transcript justify-center items-center cursor-pointer hover:bg-accent-main hover:text-white">
  //             {textData.timestamp_text}
  //           </p>
  //         </p>
  //       );
  //     });
  //   }

  //   return <span className="text-xs opacity-40">[add caption here]</span>;
  // }, [wordsArray, _id]);

  const renderContent = useCallback(() => {
    if (isEditing) {
      const textContent =
        latestPendingEdit?.timestamp_text ||
        editInfo.text ||
        timestamp_text ||
        contentRef.current;

      return (
        <EditableContent
          id={`editable-closeCaption-translated-${data._id}`}
          content={textContent}
          onChange={handleOnInputChange}
          onBlur={handleSave}
          resetIndex={mapedIdx}
          onKeyDown={handleKeyDown}
          isTemp={data.isTemp}
        />
      );
    }

    if (latestPendingEdit && !isEditing) {
      if (latestPendingEdit.timestamp_text.trim() === '') {
        return (
          <span className="text-xs opacity-40">
            [add translated caption here]
          </span>
        );
      }
      return latestPendingEdit.timestamp_text;
    }

    if (searchQuery) {
      return renderHighlightedText(
        contentRef.current || editInfo?.text || timestamp_text || '',
        segment_idx || 0,
      );
    }

    if (wordsArray && wordsArray.length > 0) {
      return (
        <TranslatedWordRender
          words={wordsArray as any}
          isTranscriptEditing={false}
          isTranslationsEditing={isTranslationsEditing}
        />
      );
    }

    if (data.isTemp || data.timestamp_text === '') {
      return (
        <span className="text-xs opacity-40">
          [add translated caption here]
        </span>
      );
    }

    return contentRef.current || timestamp_text || '';
  }, [
    isEditing,
    latestPendingEdit,
    editInfo,
    timestamp_text,
    wordsArray,
    searchQuery,
    isTranslationsEditing,
  ]);

  // Handles the setting of the edit info when the latest pending edit changes
  useEffect(() => {
    if (latestPendingEdit) {
      const text = latestPendingEdit.timestamp_text;
      contentRef.current = text;

      const startTimeInSec = timestampToSeconds(
        latestPendingEdit.timestamp_start,
      );
      const endTimeInSec = timestampToSeconds(latestPendingEdit.timestamp_end);

      setEditInfo({
        text,
        wps: calculateWps({ text, endTimeInSec, startTimeInSec }),
        wpm: calculateWpm({ text, endTimeInSec, startTimeInSec }),
        cps: calculateCps({ text, endTimeInSec, startTimeInSec }),
        cpm: calculateCpm({ text, endTimeInSec, startTimeInSec }),
        cpl: calculateCpl({ text }),
        htmlContent: '',
        isInProgress: false,
      });

      if (latestPendingEdit.isInProgress) {
        setIsTyping(true);
        setIsEditing(true);
      }
    } else {
      setEditInfo((prev) => ({
        ...prev,
        text: wordsArray?.map((word) => word.timestamp_text).join(' ') || ' ',
      }));
    }
  }, [data._id, latestPendingEdit]);

  useEffect(() => {
    if (translatedData?.length) {
      scanTextForHighlights(translatedData, searchQuery, 'segment_idx');
    }
  }, [translatedData, searchQuery, isMatchCase]);

  // Listens for the translated-edit event to disable the edit mode when adding a new original segment
  useEffect(() => {
    const handleTranslatedEdit = (event: CustomEvent) => {
      setIsTranslatedEditDisabled(event.detail?.isTranslatedEditDisabled);
    };

    document.addEventListener(
      'translated-edit',
      handleTranslatedEdit as EventListener,
    );

    return () => {
      document.removeEventListener(
        'translated-edit',
        handleTranslatedEdit as EventListener,
      );
    };
  }, []);

  useEffect(() => {
    if (
      data.isTemp &&
      data.timestamp_text === '' &&
      !isEditing &&
      isTranslatedEditDisabled
    ) {
      setIsEditing(true);

      setEditInfo((prev) => ({
        ...prev,
        text: ' ',
        htmlContent: '',
      }));
    }
  }, [data._id, isTranslatedEditDisabled]);

  // Add this effect to listen for update events
  useEffect(() => {
    const handleTranslationUpdate = (event: CustomEvent) => {
      if (event.detail?.type === 'closeCaption') {
        // Force re-render on next tick to ensure data is ready
        setTimeout(() => {
          setEditInfo((prev) => {
            if (prev.text !== timestamp_text && timestamp_text) {
              const startTimeInSec = timestampToSeconds(timestamp_start);
              const endTimeInSec = timestampToSeconds(timestamp_end);

              return {
                text: timestamp_text,
                wps: calculateWps({
                  text: timestamp_text,
                  endTimeInSec,
                  startTimeInSec,
                }),
                wpm: calculateWpm({
                  text: timestamp_text,
                  endTimeInSec,
                  startTimeInSec,
                }),
                cps: calculateCps({
                  text: timestamp_text,
                  endTimeInSec,
                  startTimeInSec,
                }),
                cpm: calculateCpm({
                  text: timestamp_text,
                  endTimeInSec,
                  startTimeInSec,
                }),
                cpl: calculateCpl({ text: timestamp_text }),
                htmlContent: '',
                isInProgress: false,
              };
            }
            return prev;
          });
        }, 10);
      }
    };

    // Add event listener
    window.addEventListener(
      'translation-data-updated',
      handleTranslationUpdate as EventListener,
    );

    // Cleanup
    return () => {
      window.removeEventListener(
        'translation-data-updated',
        handleTranslationUpdate as EventListener,
      );
    };
  }, [timestamp_text, timestamp_start, timestamp_end, segment_idx]);

  // Handles the focus and cursor placement when editing a translated close caption
  useEffect(() => {
    if (isEditing && !isTranslatedEditDisabled) {
      const editableElement = document.querySelector(
        `#editable-closeCaption-translated-${data._id}`,
      )?.childNodes[0] as HTMLElement;

      // If the editable element exists
      if (editableElement) {
        editableElement.focus();

        const range = document.createRange();
        range.selectNodeContents(editableElement);
        range.collapse(false);

        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  }, [isEditing, isTranslatedEditDisabled]);

  // Add key forcing component re-render when text changes
  const contentKey = useMemo(
    () => `caption-${segment_idx}-${timestamp_text?.length || 0}`,
    [segment_idx, timestamp_text],
  );

  return (
    <div
      id={`single-translated-closecaption-container-${data._id}`}
      className={cn(
        'relative flex h-full w-full min-w-0 items-start bg-background-translated px-5 py-[8px] pt-3',
        makewithsalinaroute && 'bg-input-and-foreground-main',
        mapedIdx === 0 &&
          isTranslationsEditing &&
          `border-t ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-t-md`,
        mapedIdx === (translatedData?.length ?? 0) - 1 &&
          isTranslationsEditing &&
          `border-b ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-b-md`,
        isTranslationsEditing &&
          `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable z-[101]`,
      )}
      key={contentKey}
    >
      <div className="h-full w-full items-start gap-2 bg-green-500/0">
        <div className="h-full w-full bg-red-500/0">
          <div className="invisible h-[2.75rem]" />
          <div className="flex w-full min-w-0 flex-col bg-blue-500/0">
            <div className="flex w-full items-center justify-between">
              <p
                className={cn(
                  'w-full cursor-pointer break-words bg-red-500/0 p-1 text-left !text-transcript font-normal text-text-paragraph outline-none selection:bg-[#B4D7FE]',
                  theme !== 'light' && 'selection:text-[#333333]',
                  active &&
                    selectedCCToShow === 'translated' &&
                    'font-semibold',
                  (isEditing || isTranslationsEditing) &&
                    'cursor-text outline-none',
                  (wordsArray?.length ?? 0) === 0 && 'cursor-default',
                  (data.isTemp || data.timestamp_text === '') &&
                    !isTranslationsEditing &&
                    'rounded-sm border py-0 outline-1 outline-black',
                )}
                onClick={() => {
                  resetReactVirtualized({
                    rowIndex: mapedIdx,
                  });

                  if (isEditing) return;

                  if (isTranslationsEditing) {
                    setIsEditing(true);
                  }
                }}
              >
                {renderContent()}
              </p>
            </div>

            <div
              className={cn(
                'flex items-center gap-1 pl-1 text-[10px] text-[#64748b]',
                isTranslationsEditing && 'invisible',
              )}
            >
              {data.syncing_status === 'synced' && (
                <>
                  <IoCloudDoneOutline className="h-4 w-4 text-salina-green-500" />
                  <p className="text-xxs text-salina-green-500">
                    Saved to cloud
                  </p>
                </>
              )}
              {data.syncing_status === 'pending' && (
                <p className="animate-pulse text-xxs">Saving...</p>
              )}
            </div>

            <div className="mt-auto hidden">
              <CaptionSmallPills
                cpl={editInfo.cpl}
                wpm={editInfo.wpm}
                wps={editInfo.wps}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoSingleTranslate);
