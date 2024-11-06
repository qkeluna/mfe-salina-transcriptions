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
import ArrowLeftTriangle from '@/assets/icons/ArrowLeftTriangle';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { MAXIMUM_CHARACTERS_CLOSECAPTION } from '@/lib/constants';
// import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
// import useMoveTime from '@/hooks/useMoveTime';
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
import {
  // IProgressiveTranscription,
  IWordSegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { memo, useEffect, useMemo, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { useLocation, useSearchParams } from 'react-router-dom';
// import useActiveSegment from '@/hooks/useActiveSegment';
import useMoveTime from '@/hooks/useMoveTime';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import CaptionSmallPills from './CaptionSmallPills';
import TimeStamps from './TimeStamps';
import VideoAction from './VideoAction';
import VideoHighlightedCaption from './VideoHighlightedCaption';

interface CaptionProps {
  mapedIdx: number;
  captionDetails: ITranscriptTimestamps;
  TranslatedSegmentId: string;
  active: boolean;
  // setTranscription: React.Dispatch<
  //   React.SetStateAction<IProgressiveTranscription[] | undefined>
  // >;
  segment_index: number;

  // transcription?: IProgressiveTranscription[];
}

const VideoCaption = ({
  captionDetails,
  active,
  // setTranscription,
  // transcription,
  segment_index,
  TranslatedSegmentId,
  mapedIdx,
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

    // proofread,
  } = captionDetails;
  // const { toast } = useToast();
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInChapter = pathname.includes('chapter');
  const isSharedVideo = pathname === '/video/shared';
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  // const languageCode = searchParams.get('translationLanguage');

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState({
    text: timestamp_text,
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  });
  const { setIsVideoPlaying, videoJSPlayerRef } = videoPlayerStore([
    'setIsVideoPlaying',
    'videoPlayer',
    'videoJSPlayerRef',
    // 'videoCurrentTime',
  ]);
  const { jumpTime } = useMoveTime();

  const { transcription, setTranscription } = useVideoStore([
    'transcription',
    'setTranscription',
  ]);
  // const { handleMoveTime } = useMoveTime();
  const { isHighlightedText, closeCaptionDetails } = transcribeStore([
    'isHighlightedText',
    'closeCaptionDetails',
  ]);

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

  // const { getVideoDetails, getTranscript } = useVideo();
  const { updateTranscript } = syncTranscript();
  // const { getActiveWordSegment } = useActiveKeyWord();

  const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);

  const initialPayload = {
    ...captionDetails,
  };

  // const moveCurrentTime = (timestamp: string) => {
  //   const time = timestampToSeconds(timestamp) + 0.01;
  //   let fixedTime = Number(time.toFixed(2));

  //   if (fixedTime < 1) {
  //     fixedTime = 1;
  //   }

  //   // handleMoveTime({ time: fixedTime });
  // };

  // const active: any = useActiveSegment({ timestamp_start, timestamp_end });

  // console.log(active);

  // const activeWordKey = useMemo(() => {
  //   const item = wordsArray?.find((word) =>
  //     isInBetweenCurrent(word.timestamp_start, word.timestamp_end, 0),
  //   );

  //   return item;
  // }, []);

  const handleEditMode = () => {
    setIsVideoPlaying(false);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: false,
    // });
  };

  const handleUpdateTimestamp = (payload: ITranscriptTimestamps) => {
    setIsEditing(false);

    // console.log({ payload });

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

  const handleSubmit = async () => {
    const trimmedValue = editInfo.text.trim();
    setIsEditing(false);

    if (timestamp_text === editInfo.text) {
      setIsEditing(false);
      return;
    }

    if (!trimmedValue) {
      setEditInfo((prev) => ({
        ...prev,
        text: timestamp_text,
      }));

      return;
    }

    handleUpdateTimestamp({
      ...initialPayload,
      timestamp_text: trimmedValue,
      timestamp_cpl: editInfo.cpl,
      timestamp_cps: editInfo.cps,
      timestamp_cpm: editInfo.cpm,
      timestamp_wpm: editInfo.wpm,
      timestamp_wps: editInfo.wps,
    });
  };

  const handleKeyEvent = async (
    event: React.KeyboardEvent<HTMLParagraphElement>,
  ) => {
    if (event.key === 'Enter') {
      handleSubmit();
      event.preventDefault();
    }
  };

  const handleOnInputChange = (e: any) => {
    // e.preventDefault();
    // if (e.currentTarget.innerText.trim() === '') return;
    resetReactVirtualized();
    console.log('resetReactVirtualized');
    const value = e.currentTarget.innerText
      .replace(/\n/g, '')
      .replace(/^\s+/, '');

    // const { value } = e.target;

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

  const getGroupTranscription = useMemo(() => {
    // const start = timestampToSeconds(timestamp_start);
    // const end = timestampToSeconds(timestamp_end);

    // const wordsWithinTimestamp = getWordsArray?.filter(
    //   (word) =>
    //     timestampToSeconds(word.timestamp_start) >= start &&
    //     timestampToSeconds(word.timestamp_end) <= end,
    // );
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData) => {
        return (
          <span className={cn('break-words min-w-0')}>
            <span className=""> </span>
            <span
              key={`text-${textData.word_segment_idx}`}
              id={`text-id-${textData.word_segment_idx}`}
              className={cn(
                'rounded-[4px] px-[1px] break-words min-w-0',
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
  }, [timestamp_start, timestamp_end, wordsArray]);

  useEffect(() => {
    if (isEditing) {
      const editableElement = document.querySelector(
        '#editable-closeCaption',
      ) as HTMLElement;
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
        'py-[8px] w-full relative min-w-0 px-10',
        (makewithairoute || isInChapter) && 'px-6',
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-2 w-full bg-blue-500/0 h-full min-w-0 ',
          hideTranslatedData && 'px-[7.5rem]',
          makewithairoute && 'px-0',
        )}
      >
        <div className="flex items-center gap-4 bg-blue-500/0 w-[100%] break-words min-w-0">
          <p className="font-[600] text-[14px] text-text-paragraph">
            {segment_idx !== null && (mapedIdx + 1).toString().padStart(3, '0')}
          </p>
          <ArrowLeftTriangle className="w-3 flex-shrink-0 text-text-paragraph" />

          <p
            // ref={contentEditableRef}
            id={`close-caption-text-parent-id-${mapedIdx + 1}`}
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] h-full py-0 cursor-pointer bg-green-500/0 break-words focus-visible:bg-transparent outline-none text-text-paragraph relative min-w-0  w-full',
              active &&
                !isHighlightedText &&
                // !== translated
                'font-semibold',
              isEditing && 'outline-none cursor-text',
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

              // moveCurrentTime(timestamp_start);
            }}
            // onInput={handleOnInputChange}
            onBlur={handleSubmit}
            onKeyDown={handleKeyEvent}
            // dangerouslySetInnerHTML={{ __html: editedText }}
          >
            {!isEditing ? (
              active && isHighlightedText ? (
                <VideoHighlightedCaption
                  timestamp_start_init={timestamp_start}
                  timestamp_end_init={timestamp_end}
                  wordsArray={wordsArray}
                  // moveCurrentTime={moveCurrentTime}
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
            )}
          </p>

          {/* {isUpdateTimestampLoading && <AnimatedLoader color="#27286d" />} */}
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
                // onClick={moveCurrentTime}
                start={timestamp_start}
                end={timestamp_end}
              />
            </div>

            {/* translationTargetLanguage.label && !hideTranslatedData */}

            <div
              className={cn(
                '',
                // (!hideTranslatedData || makewithairoute) &&
                //   'group-hover:hidden',
              )}
            >
              {/* //group-hover:hidden */}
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
