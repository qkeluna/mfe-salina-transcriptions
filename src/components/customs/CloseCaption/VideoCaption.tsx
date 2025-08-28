/* eslint-disable no-underscore-dangle */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* eslint-disable react/no-array-index-key */
/* eslint-disable consistent-return */
/* eslint-disable jsx-a11y/no-autofocus */
/* eslint-disable no-plusplus */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { useTheme } from '@/components/ui/theme-provider';
import batchUpdate from '@/dataServices/salina/new-workflow/batchUpdate';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { MAXIMUM_CHARACTERS_CLOSECAPTION } from '@/lib/constants';
import {
  addWhiteSpaces,
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  confidenceColor,
  confidenceColorForTiptap,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useEffect, useMemo, useState } from 'react';
import { IoMdSync } from 'react-icons/io';
import { IoCloudDoneOutline } from 'react-icons/io5';
import { useLocation, useSearchParams } from 'react-router-dom';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import MissingTranscriptButton from '../Transcript/MissingTranscriptButton';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';
import CaptionSmallPills from './CaptionSmallPills';
import SpeakerCaption from './SpeakerCaption';
import TimeStamps from './TimeStamps';
import VideoAction from './VideoAction';
import VideoHighlightedCaption from './VideoHighlightedCaption';

interface CaptionProps {
  mapedIdx: number;
  captionDetails: ITranscriptTimestamps;
  TranslatedSegmentId: string;
  active: boolean;
  segment_index: number;
  setIsTyping: (isTyping: boolean) => void;
}

/**
 * Render the video caption with details and manage its editing state.
 *
 * @param {ITranscriptTimestamps} captionDetails - The details of the caption to be displayed.
 * @param {boolean} active - Indicates if the caption is currently active.
 * @param {number} segment_index - The index of the caption segment.
 * @param {string} TranslatedSegmentId - The ID of the translated segment.
 * @param {number} mapedIdx - The mapped index for the caption.
 */
const VideoCaption = ({
  captionDetails,
  active,
  segment_index,
  TranslatedSegmentId,
  mapedIdx,
  setIsTyping,
}: CaptionProps) => {
  const {
    _id,
    segment_idx,
    timestamp_cpl,
    timestamp_wpm,
    timestamp_wps,
    timestamp_end,
    timestamp_start,
    timestamp_text,
    words: wordsArray,
    syncing_status,
    is_missing_transcript,
    reprocess_status,
  } = captionDetails;

  const { pathname } = useLocation();

  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');
  const isSharedVideo = pathname === '/transcriptions/shared';
  const [searchParams] = useSearchParams();

  const processId = searchParams.get('processId');

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState({
    text: timestamp_text,
    htmlContent: '',
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
    isInProgress: false,
  });

  const { videoJSPlayerRef, videoCurrentTime } = videoPlayerStore([
    'videoCurrentTime',
    'videoJSPlayerRef',
  ]);
  const { jumpTime, videoControls } = useMoveTime();
  const { theme } = useTheme();

  // const { transcription, setTranscription } = useVideoStore([
  //   'transcription',
  //   'setTranscription',
  // ]);
  const {
    closeCaptionDetails,
    selectedHighlightOption,
    isTranscriptEditing,
    isTranslationsEditing,
    addPendingEdit,
    pendingEdits,
    isWordConfidenceOn,
    setCloseCaptionDetails,
  } = transcribeStore([
    'closeCaptionDetails',
    'selectedHighlightOption',
    'isTranscriptEditing',
    'isTranslationsEditing',
    'addPendingEdit',
    'pendingEdits',
    'isWordConfidenceOn',
    'setCloseCaptionDetails',
  ]);

  const {
    scanParagraphsForHighlights,
    renderHighlightedTextForParagraphs,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('original');

  // const {
  //   transcodedData,
  //   setTranscodedData,
  //   isTranscriptionComplete,
  //   currentTranscriptPage,
  // } = useVideoStore([
  //   'transcodedData',
  //   'setTranscodedData',
  //   'isTranscriptionComplete',
  //   'currentTranscriptPage',
  // ]);

  const { updateSegmentTimestamp } = batchUpdate();

  const filteredcloseCaptionDetails = useMemo(
    () => closeCaptionDetails as ITranscriptTimestamps[],
    [closeCaptionDetails],
  );

  const previousCaptionDetails = {
    ...filteredcloseCaptionDetails[segment_index - 1],
    segment_idx: segment_index,
  };
  const nextCaptionDetails = {
    ...filteredcloseCaptionDetails[segment_index + 1],
    segment_idx: segment_index,
  };

  const { timestamp_end: previousTimeEnd } = previousCaptionDetails;
  const { timestamp_start: nextTimeStart } = nextCaptionDetails;

  // const { updateTranscript } = syncTranscript();
  const { getActiveWordSegment } = useActiveKeyWord();
  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const {
    hideTranslatedData,
    showTranslatedCloseCaption,
    setShowTranslatedCloseCaption,
  } = useTranslatedStore([
    'hideTranslatedData',
    'showTranslatedCloseCaption',
    'setShowTranslatedCloseCaption',
  ]);

  const initialPayload = {
    ...captionDetails,
  };

  const activeWordKey = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return getActiveWordSegment({
        isPrev: true,
        time: videoCurrentTime,
        wordSegments: wordsArray,
      });
    }
  }, [videoCurrentTime, wordsArray]);

  const calculateCharacters = (
    value: string,
    endTimeInSec: number,
    startTimeInSec: number,
  ) => {
    const charactersPerLine = calculateCpl({ text: value });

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

    return {
      wps: wordsPerSec,
      wpm: wordsPerMin,
      cps: charactersPerSec,
      cpm: charactersPerMin,
      cpl: charactersPerLine,
    };
  };

  const latestPendingEdit = useMemo(() => {
    const captionPendingEdits = pendingEdits[captionDetails._id!];
    return captionPendingEdits?.at(-1);
  }, [pendingEdits, captionDetails._id]);

  const handleUpdateTimestamp = async (payload: ITranscriptTimestamps) => {
    setIsEditing(false);

    const clonedCloseCaption = filteredcloseCaptionDetails;

    const updatedCloseCaption = clonedCloseCaption.map((item) => {
      if (item._id === captionDetails._id) {
        return {
          ...item,
          timestamp_start: payload.timestamp_start,
          timestamp_end: payload.timestamp_end,
        };
      }
      return item;
    });

    setCloseCaptionDetails(updatedCloseCaption as any);

    try {
      const response = await updateSegmentTimestamp({
        process_id: processId!,
        segment_id: captionDetails._id!,
        timestamp_start: payload.timestamp_start,
        timestamp_end: payload.timestamp_end,
      });

      console.log(response);
    } catch (error) {
      setCloseCaptionDetails(clonedCloseCaption as any);
      console.log(error);
    }

    // setEditInfo((prev) => ({
    //   ...prev,
    //   wps: 0,
    //   wpm: 0,
    //   cps: 0,
    //   cpm: 0,
    //   cpl: 0,
    // }));

    // const segmentToBeUpdated = transcription
    //   ? transcription
    //       // eslint-disable-next-line @typescript-eslint/no-shadow
    //       .filter((_, index) => index === payload.transcription_segment)
    //       .map((item) => item.segments)
    //       .flat(1)
    //   : [];

    // const updatedSegmentIndex = segmentToBeUpdated.map((item) => {
    //   if (item._id === payload._id) {
    //     const words = payload.timestamp_text.split(' ');
    //     const start = timestampToSeconds(payload.timestamp_start);
    //     const end = timestampToSeconds(payload.timestamp_end);
    //     const totalDuration = end - start;
    //     const wordDuration = totalDuration / words.length;
    //     const wordSegments: IWordSegments[] = words.map((word, idx) => {
    //       const segmentStart = start + idx * wordDuration;
    //       const segmentEnd = segmentStart + wordDuration;

    //       return {
    //         timestamp_end: convertSecondsToTimestamp(segmentEnd),
    //         timestamp_start: convertSecondsToTimestamp(segmentStart),
    //         confidence: 1.0, // example value
    //         timestamp_text: word,
    //         word_segment_idx: idx,
    //       };
    //     });

    //     return {
    //       ...item,
    //       proofread: true,
    //       timestamp_start: payload.timestamp_start,
    //       timestamp_end: payload.timestamp_end,
    //       timestamp_text: payload.timestamp_text,
    //       words: wordSegments,
    //     };
    //   }

    //   return item;
    // });

    // const updatedTranscript = transcription
    //   ? transcription.map((item, index) => {
    //       if (index === payload.transcription_segment) {
    //         return {
    //           ...item,
    //           segments: updatedSegmentIndex,
    //         };
    //       }
    //       return item;
    //     })
    //   : [];

    // setTranscription(updatedTranscript);

    // const updatedSegmentIndexToPersist = updatedSegmentIndex.find(
    //   (item) => item._id === payload._id,
    // );
    // persistVideoTranscriptIDB(
    //   processId || '',
    //   isTranscriptionComplete,
    //   currentTranscriptPage,
    //   updatedTranscript,
    // ).then(() => {
    //   if (processId) {
    //     updateTranscript({
    //       process_id: processId,
    //       transcribe_timestamps: [updatedSegmentIndexToPersist!],
    //     });
    //   }
    // });

    // setTranscodedData({
    //   ...transcodedData,

    //   transcript: updatedTranscript,
    // });
  };

  const generateHighlightedHtml = () => {
    if (!wordsArray || wordsArray.length === 0) return timestamp_text;

    return wordsArray
      .map((textData) => {
        const wordText = textData?.timestamp_text;

        if (isEditing && isWordConfidenceOn) {
          if (textData?.confidence && textData.confidence < 0.8) {
            const markStyle = confidenceColorForTiptap(
              textData?.confidence || 100,
              theme,
            );
            return `<mark ${markStyle}>${wordText}</mark>`;
          }
          return wordText;
        }
        return wordText;
      })
      .join(' ');
  };

  /**
   * Handle input change events and update the editing information.
   * Resets the virtualized component and processes the input value to calculate
   * various metrics such as characters per line, words per second, and more.
   */
  const handleOnInputChange = (text: string, htmlContent: string) => {
    setIsTyping(true);

    const plainText = addWhiteSpaces(text);
    const value = plainText.replace(/\n/g, '');

    if (value.length > MAXIMUM_CHARACTERS_CLOSECAPTION) {
      setEditInfo((prev) => ({
        ...prev,
        text: value.substr(0, MAXIMUM_CHARACTERS_CLOSECAPTION),
      }));

      return;
    }

    const startTimeInSec = timestampToSeconds(timestamp_start);
    const endTimeInSec = timestampToSeconds(timestamp_end);

    const charactersPerLine = calculateCpl({ text: value });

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

    setEditInfo({
      wps: wordsPerSec,
      wpm: wordsPerMin,
      cps: charactersPerSec,
      cpm: charactersPerMin,
      cpl: charactersPerLine,
      text: value,
      htmlContent,
      isInProgress: true,
    });
  };

  const handleSave = async (plainText: string, htmlContent: string) => {
    if (captionDetails.isTemp && plainText === '') {
      const filteredCloseCaptionDetails = closeCaptionDetails.filter(
        (item) => !(item._id === captionDetails._id),
      );

      const filteredTranslatedCloseCaption = showTranslatedCloseCaption.filter(
        (_, index) => index !== mapedIdx,
      );

      if (filteredTranslatedCloseCaption) {
        resetReactVirtualized();
        setIsEditing(false);
        setCloseCaptionDetails(filteredCloseCaptionDetails);
        setShowTranslatedCloseCaption(filteredTranslatedCloseCaption);
      }

      return;
    }

    if (captionDetails.isTemp) {
      const cleanedText = plainText
        .replace(/\n+$/, '')
        .replace(/\s+$/, '')
        .trim();

      const submitEvent = new CustomEvent('segmentTextSubmit', {
        detail: {
          id: captionDetails._id,
          text: cleanedText,
        },
      });
      document.dispatchEvent(submitEvent);
    }

    const segmentUpdate = {
      segment_id: captionDetails._id!,
      timestamp_text: plainText,
      htmlContent,
      isInProgress: false,
      timestamp_start,
      timestamp_end,
    };

    setIsTyping(false);
    setIsEditing(false);

    if (latestPendingEdit?.timestamp_text !== plainText) {
      addPendingEdit(captionDetails._id!, segmentUpdate);
    }
  };

  const getGroupTranscription = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData) => {
        return (
          <span
            className={cn(
              'min-w-0 break-words pb-1',
              activeWordKey?.word_segment_idx! >= textData.word_segment_idx! &&
                selectedHighlightOption === 'option3' &&
                'bg-[#E05044] text-white',
            )}
          >
            <span className=""> </span>
            <span
              key={`text-${textData.word_segment_idx}`}
              id={`text-id-${textData.word_segment_idx}`}
              className={cn(
                'min-w-0 break-words rounded-[4px] px-[1px] text-transcript',
                !isTranscriptEditing &&
                  !isTranslationsEditing &&
                  'cursor-pointer hover:bg-accent-main hover:text-white',
                isWordConfidenceOn &&
                  confidenceColor(textData?.confidence || 100, theme),
              )}
              onClick={() => {
                if (!isTranscriptEditing) {
                  jumpTime({
                    time: timestampToSeconds(textData?.timestamp_start),
                  });

                  videoControls({
                    play: false,
                  });
                }
              }}
            >
              {textData.timestamp_text.trim()}
            </span>
          </span>
        );
      });
    }

    return <span className="text-xs opacity-40">[add caption here]</span>;
  }, [
    timestamp_start,
    timestamp_end,
    wordsArray,
    activeWordKey,
    selectedHighlightOption,
    videoJSPlayerRef,
    isTranscriptEditing,
    isTranslationsEditing,
    isWordConfidenceOn,
    theme,
  ]);

  // keydown event for submitting newly added caption
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!captionDetails.isTemp) return;

    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();

      const editableElement = document.querySelector(
        `#editable-caption-${captionDetails._id}`,
      )?.childNodes[0] as HTMLElement;

      if (editableElement) {
        const text = editableElement.innerText || '';
        const html = editableElement.innerHTML || '';

        handleSave(text, html);
      }
    }
  };

  const renderCaption = () => {
    const htmlContent =
      latestPendingEdit?.htmlContent ||
      editInfo.htmlContent ||
      generateHighlightedHtml() ||
      '';

    if (isEditing) {
      return (
        <EditableContent
          id={`editable-caption-${_id}`}
          content={htmlContent}
          onChange={handleOnInputChange}
          onBlur={handleSave}
          resetIndex={mapedIdx}
          onKeyDown={handleKeyDown}
          isTemp={captionDetails.isTemp}
        />
      );
    }

    if (latestPendingEdit) {
      return (
        <div
          className="w-full !text-transcript"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: latestPendingEdit.htmlContent }}
        />
      );
    }

    if (
      active &&
      (!selectedHighlightOption || selectedHighlightOption !== 'off')
    ) {
      return <VideoHighlightedCaption wordsArray={wordsArray} />;
    }

    if (searchQuery) {
      return (
        <div>
          {renderHighlightedTextForParagraphs(captionDetails, mapedIdx)}
        </div>
      );
    }

    return getGroupTranscription;
  };

  useEffect(() => {
    if (closeCaptionDetails?.length) {
      scanParagraphsForHighlights(closeCaptionDetails, searchQuery);
    }
  }, [closeCaptionDetails, searchQuery, isMatchCase]);

  useEffect(() => {
    if (
      captionDetails.isTemp &&
      captionDetails.timestamp_text === '' &&
      !isEditing
    ) {
      setIsEditing(true);

      setEditInfo((prev) => ({
        ...prev,
        text: '',
        htmlContent: '',
      }));
    }
  }, [captionDetails._id]);

  useEffect(() => {
    if (isEditing) {
      setEditInfo((prev) => ({
        ...prev,
        text: timestamp_text,
        htmlContent: generateHighlightedHtml(),
      }));
    }
  }, [isEditing, wordsArray]);

  // Handles the setting of the edit info when the latest pending edit changes
  useEffect(() => {
    if (latestPendingEdit) {
      const text = latestPendingEdit.timestamp_text;
      const { htmlContent } = latestPendingEdit.htmlContent;

      const startTimeInSec = timestampToSeconds(
        latestPendingEdit.timestamp_start,
      );
      const endTimeInSec = timestampToSeconds(latestPendingEdit.timestamp_end);

      setEditInfo({
        text,
        htmlContent: htmlContent || generateHighlightedHtml(),
        wps: calculateWps({ text, endTimeInSec, startTimeInSec }),
        wpm: calculateWpm({ text, endTimeInSec, startTimeInSec }),
        cps: calculateCps({ text, endTimeInSec, startTimeInSec }),
        cpm: calculateCpm({ text, endTimeInSec, startTimeInSec }),
        cpl: calculateCpl({ text }),
        isInProgress: latestPendingEdit.isInProgress,
      });

      if (latestPendingEdit.isInProgress) {
        setIsTyping(true);
        setIsEditing(true);
      }
    } else {
      const words = wordsArray?.map((word) => word.timestamp_text).join(' ');

      if (words) {
        const newCalculatedCharacters = calculateCharacters(
          words,
          timestampToSeconds(timestamp_end),
          timestampToSeconds(timestamp_start),
        );

        setEditInfo({
          text: timestamp_text,
          htmlContent: generateHighlightedHtml(),
          wps: newCalculatedCharacters.wps,
          wpm: newCalculatedCharacters.wpm,
          cps: newCalculatedCharacters.cps,
          cpm: newCalculatedCharacters.cpm,
          cpl: newCalculatedCharacters.cpl,
          isInProgress: false,
        });
      }
    }
  }, [captionDetails._id, latestPendingEdit]);

  // Handles the focus and cursor placement when editing a close caption
  useEffect(() => {
    if (isEditing) {
      const editableElement = document.querySelector(
        `#editable-caption-${captionDetails._id}`,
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
  }, [isEditing]);

  return (
    <div
      className={cn(
        'relative w-full min-w-0 px-10 py-[8px]',
        (makewithsalinaroute || isInChapter) && 'px-6',
      )}
    >
      <div
        className={cn(
          'flex h-full w-full min-w-0 flex-col gap-2 bg-blue-500/0',
          hideTranslatedData && 'px-[7.5rem]',
          makewithsalinaroute && 'px-0',
        )}
      >
        {!is_missing_transcript && (
          <SpeakerCaption
            timestamp_start={timestamp_start}
            timestamp_end={timestamp_end}
            processId={processId || undefined}
            segment_idx={segment_idx !== null ? segment_idx : -1} // Provide a default value if null
            segment_id={captionDetails._id || '0'}
            // transcription_segment={captionDetails.transcription_segment}
          />
        )}

        <div className="flex w-[100%] min-w-0 items-center gap-4 break-words bg-blue-500/0">
          <p className="text-[14px] font-[600] text-text-paragraph">
            {segment_idx !== null && (mapedIdx + 1).toString().padStart(3, '0')}
          </p>
          <Icon.ArrowLeftTriangle className="w-3 flex-shrink-0 text-text-paragraph" />

          {is_missing_transcript && reprocess_status === 'processing' && (
            <div className="flex w-full flex-col">
              <SkeletonComponent width="100%" height={16} />
              <SkeletonComponent width="80%" height={16} />
            </div>
          )}

          {is_missing_transcript ? (
            <MissingTranscriptButton
              paragraphData={captionDetails}
              missing_transcript_duration={
                captionDetails.missing_transcript_duration || 0
              }
            />
          ) : (
            <p
              id={`close-caption-text-parent-id-${mapedIdx + 1}`}
              className={cn(
                'relative h-full w-full min-w-0 break-words bg-green-500/0 py-0 text-transcript font-normal text-text-paragraph outline-none focus-visible:bg-transparent',
                active &&
                  (selectedHighlightOption === 'off' ||
                    !selectedHighlightOption) &&
                  'font-semibold',
                (isEditing || isTranscriptEditing || isTranslationsEditing) &&
                  'cursor-text outline-none',
                captionDetails.isTemp &&
                  'rounded-sm border outline-1 outline-black',
              )}
              onClick={() => {
                resetReactVirtualized({
                  rowIndex: mapedIdx,
                });

                if (isSharedVideo) return;
                if (isEditing) return;

                if (isTranscriptEditing) {
                  setIsEditing(true);
                }

                if (videoJSPlayerRef) {
                  videoJSPlayerRef.pause();
                }

                setEditInfo((prev) => ({
                  ...prev,
                  text: timestamp_text,
                  htmlContent: generateHighlightedHtml(),
                }));
              }}
              // onBlur={handleSubmit}
              // onKeyDown={handleKeyEvent}
            >
              {renderCaption()}
            </p>
          )}
        </div>

        <div className="mt-auto grid min-h-[2.3rem] grid-cols-[1fr,5rem] gap-3">
          <div className="flex flex-wrap items-center gap-5">
            <div className={cn('')}>
              <TimeStamps
                nextStart={nextTimeStart}
                prevEnd={previousTimeEnd}
                handleUpdateTimestamp={handleUpdateTimestamp}
                payload={{
                  ...initialPayload,
                  process_id: processId as string,
                  segment_id: TranslatedSegmentId,
                }}
                start={timestamp_start}
                end={timestamp_end}
              />
            </div>

            {!is_missing_transcript && (
              <div className="flex items-center gap-2">
                <CaptionSmallPills
                  cpl={editInfo.cpl || timestamp_cpl}
                  wps={editInfo.wps || timestamp_wps}
                  wpm={editInfo.wpm || timestamp_wpm}
                />
                <div
                  className={cn(
                    'flex items-center gap-1 text-[10px] text-[#64748b]',
                    isTranscriptEditing && 'hidden',
                  )}
                >
                  {syncing_status === 'synced' && (
                    <>
                      <IoCloudDoneOutline className="h-4 w-4 text-salina-green-500" />
                      <p className="text-xxs text-salina-green-500">
                        Saved to cloud
                      </p>
                    </>
                  )}
                  {syncing_status === 'pending' && (
                    <>
                      <IoMdSync className="h-4 w-4 animate-pulse" />
                      <p className="animate-pulse text-xxs">Saving...</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div
            className={cn(
              'hidden self-center group-hover:block',
              isEditing && 'group-hover:hidden',
              is_missing_transcript && 'hidden group-hover:hidden',
            )}
          >
            <VideoAction
              mapedIdx={mapedIdx!}
              captionDetails={{ ...captionDetails, segment_idx: segment_index }}
              // setTranscription={setTranscription}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoCaption);
