/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable no-promise-executor-return */
/* eslint-disable @typescript-eslint/naming-convention */
import {
  addWhiteSpaces,
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { memo, useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import _ from 'lodash';
import { toast } from '@/components/ui/use-toast';
import CaptionSmallPills from '../CloseCaption/CaptionSmallPills';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';

interface SingleTranscriptProps {
  data: ITranslatedCloseCaption;
  active?: boolean;
  translatedData?: any[];
  makewithsalinaroute?: boolean;
  setIsTyping: (isTyping: boolean) => void;
  isTyping: boolean;
}

const VideoSingleTranslate = ({
  data,
  active,
  translatedData,
  makewithsalinaroute,
  setIsTyping,
  isTyping,
}: SingleTranscriptProps) => {
  const {
    segment_idx,
    timestamp_end,
    timestamp_start,
    timestamp_text,
    words: wordsArray,
    _id,
  } = data;

  const contentRef = useRef<string>(timestamp_text || '');
  const prevTimestampTextRef = useRef<string>(timestamp_text || '');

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

  const [editInfo, setEditInfo] = useState({
    text: timestamp_text || '',
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  });

  // Update the ref when timestamp_text changes
  useEffect(() => {
    if (timestamp_text !== prevTimestampTextRef.current) {
      console.log(
        'Text changed from',
        prevTimestampTextRef.current,
        'to',
        timestamp_text,
      );
      contentRef.current = timestamp_text || '';
      prevTimestampTextRef.current = timestamp_text || '';

      // Update the visible state when text changes externally
      setEditInfo((prev) => {
        // Only update if content actually changed
        if (prev.text !== timestamp_text) {
          const startTimeInSec = timestampToSeconds(timestamp_start);
          const endTimeInSec = timestampToSeconds(timestamp_end);
          const text = timestamp_text || '';

          return {
            text,
            wps: calculateWps({ text, endTimeInSec, startTimeInSec }),
            wpm: calculateWpm({ text, endTimeInSec, startTimeInSec }),
            cps: calculateCps({ text, endTimeInSec, startTimeInSec }),
            cpm: calculateCpm({ text, endTimeInSec, startTimeInSec }),
            cpl: calculateCpl({ text }),
          };
        }
        return prev;
      });
    }
  }, [timestamp_text, timestamp_start, timestamp_end]);

  const latestPendingEdit = useMemo(() => {
    const paragraphPendingEdits = pendingEdits[data.segment_idx!.toString()];
    return paragraphPendingEdits?.at(-1);
  }, [pendingEdits, data.segment_idx]);

  const handleOnInputChange = (text: string, htmlContent: string) => {
    if (!isTyping) {
      setIsTyping(true);
    }

    resetReactVirtualized();

    const plainText = addWhiteSpaces(text);
    const value = plainText.replace(/\n/g, '');

    const charactersPerLine = calculateCpl({ text: value });

    const startTimeInSec = timestampToSeconds(timestamp_start);
    const endTimeInSec = timestampToSeconds(timestamp_end);

    const wordsPerSec = calculateWps({
      text: value,
      endTimeInSec,
      startTimeInSec,
    });

    const wordsPerMin = calculateWpm({
      text: value,
      endTimeInSec,
      startTimeInSec,
    });

    const charactersPerSec = calculateCps({
      text: value,
      endTimeInSec,
      startTimeInSec,
    });

    const charactersPerMin = calculateCpm({
      text: value,
      endTimeInSec,
      startTimeInSec,
    });

    setEditInfo((prev) => ({
      ...prev,
      wps: wordsPerSec,
      wpm: wordsPerMin,
      cps: charactersPerSec,
      cpm: charactersPerMin,
      cpl: charactersPerLine,
      text: value,
    }));

    // Update our content ref to track the latest value
    contentRef.current = value;

    const segmentUpdate = {
      segment_id: data.segment_idx!,
      timestamp_text: value,
      timestamp_start,
      timestamp_end,
      isInProgress: true,
      htmlContent,
    };

    addPendingEdit(data.segment_idx!.toString(), segmentUpdate);
  };

  const debounceHandler = useCallback(_.debounce(handleOnInputChange, 400), [
    handleOnInputChange,
    data.segment_idx,
    timestamp_start,
    timestamp_end,
  ]);

  const handleSave = async (plainText: string, htmlContent: string) => {
    const segmentUpdate = {
      segment_id: data.segment_idx!,
      timestamp_text: plainText,
      timestamp_start,
      timestamp_end,
      htmlContent,
      isInProgress: false,
    };

    if (latestPendingEdit?.timestamp_text === plainText) {
      addPendingEdit(data.segment_idx!.toString(), segmentUpdate);
      return;
    }

    setIsTyping(false);
    setIsEditing(false);
    contentRef.current = plainText;

    // Notify that a manual edit was completed
    toast({
      title: 'Edit Applied',
      description: 'The caption has been updated',
      duration: 2000,
    });
  };

  const renderWords = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData: any, index: number) => {
        return (
          <p
            key={`word-${_id}-${index}`}
            className="inline-flex items-center justify-center"
          >
            <p className="inline-flex rounded-[4px] z-10 relative break-words ml-1 h-[1.2rem] text-[15px] leading-[28px] justify-center items-center cursor-pointer hover:bg-accent-main hover:text-white">
              {textData.timestamp_text}
            </p>
          </p>
        );
      });
    }

    return <span className="text-xs opacity-40">[add caption here]</span>;
  }, [wordsArray, _id]);

  const renderContent = () => {
    if (isEditing && isTranslationsEditing) {
      const textContent =
        latestPendingEdit?.timestamp_text ||
        editInfo.text ||
        timestamp_text ||
        contentRef.current;

      return (
        <EditableContent
          id={`editable-closeCaption-translated-${data.segment_idx}`}
          content={textContent}
          onChange={debounceHandler}
          onBlur={handleSave}
        />
      );
    }

    if (latestPendingEdit && !isEditing) {
      return latestPendingEdit.timestamp_text;
    }

    if (searchQuery) {
      // Always use contentRef for the most up-to-date content
      return renderHighlightedText(
        contentRef.current || editInfo?.text || timestamp_text || '',
        segment_idx || 0,
      );
    }

    if (wordsArray && wordsArray.length > 0) {
      return renderWords;
    }

    // Always prefer contentRef as the source of truth
    return contentRef.current || timestamp_text || '';
  };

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
      });

      if (latestPendingEdit.isInProgress) {
        setIsTyping(true);
        setIsEditing(true);
      } else {
        setEditInfo((prev) => ({
          ...prev,
          text: timestamp_text || contentRef.current,
        }));
      }
    }
  }, [data.segment_idx, latestPendingEdit]);

  useEffect(() => {
    if (translatedData?.length) {
      scanTextForHighlights(translatedData, searchQuery, 'segment_idx');
    }
  }, [translatedData, searchQuery, isMatchCase]);

  // Add this effect to listen for update events
  useEffect(() => {
    const handleTranslationUpdate = (event: CustomEvent) => {
      if (event.detail?.type === 'closeCaption') {
        console.log(`Caption ${segment_idx} received update event`);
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

  // Add key forcing component re-render when text changes
  const contentKey = useMemo(
    () => `caption-${segment_idx}-${timestamp_text?.length || 0}`,
    [segment_idx, timestamp_text],
  );

  return (
    <div
      className={cn(
        'flex items-start py-[8px] px-5 h-full w-full min-w-0 pt-3 bg-background-translated',
        makewithsalinaroute && 'bg-input-and-foreground-main',
      )}
      key={contentKey}
    >
      <div className="h-full items-start gap-2 w-full bg-green-500/0">
        <div className="w-full h-full bg-red-500/0">
          <div className="h-[2.75rem] invisible" />
          <div className="bg-blue-500/0 w-full h-full flex flex-col min-w-0">
            <div className="w-full flex gap-2 items-center">
              <p
                className={cn(
                  'font-normal text-[15px] leading-[28px] text-left break-words p-1 outline-none bg-red-500/0 w-full cursor-pointer text-text-paragraph',
                  active &&
                    selectedCCToShow === 'translated' &&
                    'font-semibold',
                  (isEditing || isTranslationsEditing) &&
                    'outline-none cursor-text',
                )}
                onClick={() => {
                  if (isEditing) return;

                  if (isTranslationsEditing) {
                    setIsEditing(true);
                  }

                  setEditInfo((prev) => ({
                    ...prev,
                    text: contentRef.current || timestamp_text || ' ',
                  }));
                }}
              >
                {renderContent()}
              </p>
            </div>

            <div className="mt-auto">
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
