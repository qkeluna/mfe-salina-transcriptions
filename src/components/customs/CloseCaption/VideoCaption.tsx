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
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { MAXIMUM_CHARACTERS_CLOSECAPTION } from '@/lib/constants';
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { ITranscriptTimestamps } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { IWordSegments, useVideoStore } from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import ContentEditable from 'react-contenteditable';
import CaptionSmallPills from './CaptionSmallPills';
import TimeStamps from './TimeStamps';
import VideoAction from './VideoAction';
import VideoHighlightedCaption from './VideoHighlightedCaption';
import SpeakerCaption from './SpeakerCaption';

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
    segment_idx,
    timestamp_cpl,
    timestamp_wpm,
    timestamp_wps,
    timestamp_end,
    timestamp_start,
    timestamp_text,
    words: wordsArray,
  } = captionDetails;
  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');
  const isSharedVideo = pathname === '/transcriptions/shared';
  const [searchParams] = useSearchParams();

  const processId = searchParams.get('processId');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const editableRef = useRef<HTMLDivElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState({
    text: timestamp_text,
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  });

  const { videoJSPlayerRef, videoCurrentTime } = videoPlayerStore([
    'videoJSPlayerRef',
    'videoCurrentTime',
  ]);
  const { jumpTime } = useMoveTime();

  const { transcription, setTranscription } = useVideoStore([
    'transcription',
    'setTranscription',
  ]);
  const {
    closeCaptionDetails,
    selectedHighlightOption,
    isTranscriptEditing,
    isTranslationsEditing,
    pendingEdits,
    setPendingEdits,
  } = transcribeStore([
    'closeCaptionDetails',
    'selectedHighlightOption',
    'isTranscriptEditing',
    'isTranslationsEditing',
    'pendingEdits',
    'setPendingEdits',
  ]);

  const {
    scanTextForHighlights,
    renderHighlightedText,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('original');

  const {
    transcodedData,
    setTranscodedData,
    isTranscriptionComplete,
    currentTranscriptPage,
  } = useVideoStore([
    'transcodedData',
    'setTranscodedData',
    'isTranscriptionComplete',
    'currentTranscriptPage',
  ]);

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

  const { updateTranscript } = syncTranscript();
  const { getActiveWordSegment } = useActiveKeyWord();

  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);

  const initialPayload = {
    ...captionDetails,
  };

  // const activeWordKey = getActiveWordSegment({
  //   isPrev: true,
  //   time: videoCurrentTime,
  //   wordSegments: wordsArray!,
  // });

  const activeWordKey = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return getActiveWordSegment({
        isPrev: true,
        time: videoCurrentTime,
        wordSegments: wordsArray,
      });
    }
  }, [videoCurrentTime, wordsArray]);

  // const handleEditMode = () => {
  //   setIsVideoPlaying(false);
  // };

  const handleUpdateTimestamp = (payload: ITranscriptTimestamps) => {
    setIsEditing(false);

    setEditInfo((prev) => ({
      ...prev,
      wps: 0,
      wpm: 0,
      cps: 0,
      cpm: 0,
      cpl: 0,
    }));

    const segmentToBeUpdated = transcription
      ? transcription
          .filter((_, index) => index === payload.transcription_segment)
          .map((item) => item.segments)
          .flat(1)
      : [];

    const updatedSegmentIndex = segmentToBeUpdated.map((item) => {
      if (item._id === payload._id) {
        const words = payload.timestamp_text.split(' ');
        const start = timestampToSeconds(payload.timestamp_start);
        const end = timestampToSeconds(payload.timestamp_end);
        const totalDuration = end - start;
        const wordDuration = totalDuration / words.length;
        const wordSegments: IWordSegments[] = words.map((word, idx) => {
          const segmentStart = start + idx * wordDuration;
          const segmentEnd = segmentStart + wordDuration;

          return {
            timestamp_end: convertSecondsToTimestamp(segmentEnd),
            timestamp_start: convertSecondsToTimestamp(segmentStart),
            confidence: 1.0, // example value
            timestamp_text: word,
            word_segment_idx: idx,
          };
        });

        return {
          ...item,
          proofread: true,
          timestamp_start: payload.timestamp_start,
          timestamp_end: payload.timestamp_end,
          timestamp_text: payload.timestamp_text,
          words: wordSegments,
        };
      }

      return item;
    });

    const updatedTranscript = transcription
      ? transcription.map((item, index) => {
          if (index === payload.transcription_segment) {
            return {
              ...item,
              segments: updatedSegmentIndex,
            };
          }
          return item;
        })
      : [];

    setTranscription(updatedTranscript);

    const updatedSegmentIndexToPersist = updatedSegmentIndex.find(
      (item) => item._id === payload._id,
    );
    persistVideoTranscriptIDB(
      processId || '',
      isTranscriptionComplete,
      currentTranscriptPage,
      updatedTranscript,
    ).then(() => {
      if (processId) {
        updateTranscript({
          process_id: processId,
          transcribe_timestamps: [updatedSegmentIndexToPersist!],
        });
      }
    });

    setTranscodedData({
      ...transcodedData,

      transcript: updatedTranscript,
    });
  };

  // const handleSubmit = async () => {
  //   const trimmedValue = editInfo.text.trim();
  //   setIsEditing(false);

  //   console.log('trimmedValue', trimmedValue);

  //   if (timestamp_text === editInfo.text) {
  //     setIsEditing(false);
  //     return;
  //   }

  //   if (!trimmedValue) {
  //     setEditInfo((prev) => ({
  //       ...prev,
  //       text: timestamp_text,
  //     }));

  //     return;
  //   }

  //   const segmentUpdate = {
  //     segment_idx: captionDetails._id!,
  //     timestamp_text: trimmedValue,
  //   };

  //   const newPendingEdits = {
  //     ...pendingEdits,
  //     [captionDetails._id!]: [
  //       ...(pendingEdits[captionDetails._id!] || []),
  //       segmentUpdate,
  //     ],
  //   };

  //   setPendingEdits(newPendingEdits);

  //   // batchUpdateSegment({
  //   //   process_id: '',
  //   //   segment_updates: [segmentUpdate],
  //   // });

  //   // handleUpdateTimestamp({
  //   //   ...initialPayload,
  //   //   timestamp_text: trimmedValue,
  //   //   timestamp_cpl: editInfo.cpl,
  //   //   timestamp_cps: editInfo.cps,
  //   //   timestamp_cpm: editInfo.cpm,
  //   //   timestamp_wpm: editInfo.wpm,
  //   //   timestamp_wps: editInfo.wps,
  //   // });
  // };

  // const handleKeyEvent = async (
  //   event: React.KeyboardEvent<HTMLParagraphElement>,
  // ) => {
  //   if (event.key === 'Enter') {
  //     handleSubmit();
  //     event.preventDefault();
  //   }
  // };

  /**
   * Handle input change events and update the editing information.
   * Resets the virtualized component and processes the input value to calculate
   * various metrics such as characters per line, words per second, and more.
   *
   * @param {React.ChangeEvent<HTMLParagraphElement>} e - The input change event.
   */
  const handleOnInputChange = (e: any) => {
    setIsTyping(true);
    resetReactVirtualized({ rowIndex: mapedIdx });

    const value = e.currentTarget.innerText
      .replace(/\n/g, '')
      .replace(/^\s+/, '');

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
    });
  };

  const handleSave = () => {
    const content = document.getElementById(
      `editable-closeCaption-${captionDetails._id}`,
    )?.innerText;

    const segmentUpdate = {
      segment_id: captionDetails._id!,
      timestamp_text: content,
    };

    const newPendingEdits = {
      ...pendingEdits,
      [captionDetails._id!]: [
        ...(pendingEdits[captionDetails._id!] || []),
        segmentUpdate,
      ],
    };

    setPendingEdits(newPendingEdits);
    setIsTyping(false);
  };

  const getGroupTranscription = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData) => {
        return (
          <span
            className={cn(
              'break-words min-w-0 pb-1',
              activeWordKey?.word_segment_idx! >= textData.word_segment_idx! &&
                selectedHighlightOption === 'option3' &&
                'text-white bg-[#E05044]',
            )}
          >
            <span className=""> </span>
            <span
              key={`text-${textData.word_segment_idx}`}
              id={`text-id-${textData.word_segment_idx}`}
              className={cn(
                'rounded-[4px] px-[1px] break-words min-w-0',
                !isTranscriptEditing &&
                  !isTranslationsEditing &&
                  'hover:bg-accent-main hover:text-white',
                // isHighlightedText &&
                //   activeWordKey?.timestamp_start ===
                //     textData?.timestamp_start &&
                //   timestampToSeconds(textData.timestamp_start) >= start &&
                //   timestampToSeconds(textData.timestamp_end) <= end &&
                //   'text-white bg-[#E05044]',
              )}
              onClick={() => {
                // moveCurrentTime(textData?.timestamp_start);
                jumpTime({
                  time: timestampToSeconds(textData?.timestamp_start),
                  pauseVideo: true,
                });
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
    isTranscriptEditing,
    isTranslationsEditing,
  ]);

  const renderCaption = () => {
    if (isEditing) {
      return (
        <ContentEditable
          id={`editable-closeCaption-${captionDetails._id}`}
          className="outline-none min-h-[2rem]"
          html={editInfo.text}
          onChange={handleOnInputChange}
          onBlur={handleSave}
        />
        // <div
        //   ref={editableRef}
        //   onInput={handleOnInputChange}
        //   onBlur={handleSubmit}
        //   className="outline-none min-h-[2rem]"
        //   suppressContentEditableWarning
        //   contentEditable
        // />
      );
    }

    if (
      active &&
      (!selectedHighlightOption || selectedHighlightOption !== 'off')
    ) {
      return (
        <VideoHighlightedCaption
          // timestamp_start_init={timestamp_start}
          // timestamp_end_init={timestamp_end}
          wordsArray={wordsArray}
        />
      );
    }

    if (searchQuery) {
      return (
        <div>
          {renderHighlightedText(
            captionDetails.timestamp_text,
            captionDetails.segment_idx!,
          )}
        </div>
      );
    }

    return getGroupTranscription;
  };

  useEffect(() => {
    if (closeCaptionDetails?.length) {
      scanTextForHighlights(closeCaptionDetails, searchQuery, 'segment_idx');
    }
  }, [closeCaptionDetails, searchQuery, isMatchCase]);

  useEffect(() => {
    if (editableRef.current) {
      editableRef.current.innerHTML = editInfo.text || '';
    }
  }, [editInfo, isTranscriptEditing]);

  return (
    <div
      className={cn(
        'py-[8px] w-full relative min-w-0 px-10',
        (makewithsalinaroute || isInChapter) && 'px-6',
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-2 w-full bg-blue-500/0 h-full min-w-0 ',
          hideTranslatedData && 'px-[7.5rem]',
          makewithsalinaroute && 'px-0',
        )}
      >
        <SpeakerCaption
          timestamp_start={timestamp_start}
          timestamp_end={timestamp_end}
          processId={processId || undefined}
          segment_idx={segment_idx !== null ? segment_idx : -1} // Provide a default value if null
          segment_id={captionDetails._id || '0'}
          transcription_segment={captionDetails.transcription_segment}
        />

        <div className="flex items-center gap-4 bg-blue-500/0 w-[100%] break-words min-w-0">
          <p className="font-[600] text-[14px] text-text-paragraph">
            {segment_idx !== null && (mapedIdx + 1).toString().padStart(3, '0')}
          </p>
          <Icon.ArrowLeftTriangle className="w-3 flex-shrink-0 text-text-paragraph" />

          <p
            id={`close-caption-text-parent-id-${mapedIdx + 1}`}
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] h-full py-0 cursor-pointer bg-green-500/0 break-words focus-visible:bg-transparent outline-none text-text-paragraph relative min-w-0  w-full',
              active &&
                (selectedHighlightOption === 'off' ||
                  !selectedHighlightOption) &&
                'font-semibold',
              (isEditing || isTranscriptEditing || isTranslationsEditing) &&
                'outline-none cursor-text',
            )}
            onClick={() => {
              if (isSharedVideo) return;
              if (isEditing) return;
              setIsEditing(true);
              if (videoJSPlayerRef) {
                videoJSPlayerRef.pause();
              }
              setEditInfo((prev) => ({
                ...prev,
                text: timestamp_text,
              }));
            }}
            // onBlur={handleSubmit}
            // onKeyDown={handleKeyEvent}
          >
            {renderCaption()}

            {/* {!isEditing ? (
              active &&
              (!selectedHighlightOption ||
                selectedHighlightOption !== 'off') ? (
                <VideoHighlightedCaption
                  timestamp_start_init={timestamp_start}
                  timestamp_end_init={timestamp_end}
                  wordsArray={wordsArray}
                />
              ) : (
                getGroupTranscription
              )
            ) : (
              <ContentEditable
                id="editable-closeCaption"
                className="outline-none min-h-[2rem]"
                html={editInfo.text}
                onChange={handleOnInputChange}
                onKeyDown={handleEditMode}
              />
            )} */}
          </p>
        </div>

        <div className="grid grid-cols-[1fr,5rem] gap-3 min-h-[2.3rem] mt-auto">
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

            <div>
              <CaptionSmallPills
                cpl={editInfo.cpl || timestamp_cpl}
                wps={editInfo.wps || timestamp_wps}
                wpm={editInfo.wpm || timestamp_wpm}
              />
            </div>
          </div>

          <div className={cn('hidden self-center group-hover:block')}>
            <VideoAction
              captionDetails={{ ...captionDetails, segment_idx: segment_index }}
              setTranscription={setTranscription}
              transcription={transcription}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoCaption);
