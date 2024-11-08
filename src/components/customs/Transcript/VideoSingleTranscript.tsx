/* eslint-disable react/no-array-index-key */
/* eslint-disable no-restricted-syntax */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-plusplus */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/naming-convention */
import ArrowLeftTriangle from '@/assets/icons/ArrowLeftTriangle';
import { useTheme } from '@/components/ui/theme-provider';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import useMoveTime from '@/hooks/useMoveTime';
import {
  // persistVideoData,
  persistVideoTranscriptIDB,
} from '@/lib/helpers/localforagehelper';
import {
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  // IProgressiveTranscription,
  ISegments,
  IWordSegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { useLocation, useSearchParams } from 'react-router-dom';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';

interface SingleTranscriptProps {
  data: {
    proofread: boolean;
    segment_idx: number;
    timestamp_cpl: number;
    timestamp_cpm: number;
    timestamp_cps: number;
    timestamp_end: string;
    timestamp_start: string;
    timestamp_text: string;
    transcription_segment: number;
    segments: ISegments[];
  };

  active: string | undefined;
  // setTranscription?: React.Dispatch<
  //   React.SetStateAction<IProgressiveTranscription[] | undefined>
  // >;
  // transcription?: IProgressiveTranscription[];
}

const VideoSingleTranscript = ({
  data,
  active,
  // setTranscription,
  // transcription,
}: SingleTranscriptProps) => {
  const animationRef = useRef<HTMLSpanElement | null>(null);

  const {
    timestamp_end,
    timestamp_text,
    timestamp_start,
    // transcription_segment,
    segment_idx,

    segments,
  } = data;
  const { pathname } = useLocation();
  const { updateTranscript } = syncTranscript();

  const makewithairoute = pathname.includes('makewithai');
  const { selectedLanguageValue } = useTranslatedStore([
    'selectedLanguageValue',
  ]);
  // const { transcodedData } = useVideoStore();
  const { videoCurrentTime, setIsVideoPlaying, videoJSPlayerRef } =
    videoPlayerStore([
      'setIsVideoPlaying',
      'videoCurrentTime',
      'videoJSPlayerRef',
    ]);
  const { numberpagescached } = useVideoStore(['numberpagescached']);
  const { isHighlightedText, transcriptDetails } = transcribeStore([
    'isHighlightedText',
    'transcriptDetails',
  ]);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { setTranscription } = useVideoStore(['setTranscription']);
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState(timestamp_text);
  const { jumpTime } = useMoveTime();
  const { getActiveWordSegment } = useActiveKeyWord();
  const [isSaving, setisSaving] = useState<boolean>(false);
  const { theme } = useTheme();
  // const { updateTranscript } = syncTranscript();

  const getWordsArray = useMemo(() => {
    const wordsArray = segments?.map((item) => item.words!).flat(1);

    return wordsArray;
  }, [segments]);

  // const activeWordKey = useMemo(() => {
  //   const item = getWordsArray?.find((word) =>
  //     isInBetweenCurrent(
  //       word?.timestamp_start,
  //       word?.timestamp_end,
  //       videoCurrentTime,
  //     ),
  //   );

  //   return item;
  // }, [videoCurrentTime]);

  const activeWordKey = useMemo(() => {
    return getActiveWordSegment({
      time: videoCurrentTime,
      wordSegments: getWordsArray!,
      isPrev: false,
    });
  }, [videoCurrentTime]);

  // const activeWordKey = useMemo(() => {
  //   return getActiveWordSegment({
  //     time: videoPlayer.videoCurrentTime,
  //     wordSegments: getWordsArray,
  //   });
  // }, [videoPlayer.videoCurrentTime]);

  // const timestampToSeconds = (timestamp: string | undefined): number => {
  //   // Regular expression to validate the timestamp format
  //   const validatedTimestamp = /^\d{2}:\d{2}:\d{2}\.\d{3}$/;

  //   // If the timestamp is invalid or undefined, return 0
  //   if (!timestamp || !validatedTimestamp.test(timestamp)) return 0;

  //   // Split the timestamp into its components and convert them to numbers
  //   const [hours, minutes, seconds, milliseconds] = timestamp
  //     .split(/[:.]/)
  //     .map(Number);

  //   // Calculate the total seconds
  //   const totalSeconds =
  //     hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;

  //   return totalSeconds;
  // };

  const getGroupTranscription = useMemo(() => {
    const start = timestampToSeconds(timestamp_start);
    const end = timestampToSeconds(timestamp_end);

    const wordsWithinTimestamp = getWordsArray?.filter(
      (word) =>
        timestampToSeconds(word?.timestamp_start) >= start &&
        timestampToSeconds(word?.timestamp_end) <= end,
    );

    if (wordsWithinTimestamp) {
      return wordsWithinTimestamp.map((textData, i: number) => {
        // console.log({
        //   textDataTimeStart: timestampToSeconds(textData.timestamp_start),
        //   textDataText: textData.timestamp_text,
        //   activeWordKeyTimeStart: timestampToSeconds(
        //     activeWordKey?.timestamp_start!,
        //   ),
        //   activeText: timestampToSeconds(activeWordKey?.timestamp_text!),
        // });

        return (
          // <span
          //   // eslint-disable-next-line react/no-array-index-key
          //   key={textData.timestamp_start + textData.timestamp_end}
          //   id={`text-id-${activeWordKey?.timestamp_start}`}
          //   className={cn(
          //     'rounded-[4px]',
          //     activeWordKey?.timestamp_start === textData?.timestamp_start &&
          //       activeWordKey?.timestamp_text === textData?.timestamp_text &&
          //       'text-white bg-[#E05044]',
          //   )}
          // >
          //   {textData?.timestamp_text}{' '}
          // </span>
          <span
            key={`word-level-transcript-${textData?.timestamp_start}-${i}`}
            className={cn(
              '',
              'rounded-[2px] px-[1px] break-words min-w-0',

              // activeWordKey?.timestamp_start! >= textData.timestamp_start &&
              //   timestampToSeconds(textData.timestamp_start) >= start &&
              //   timestampToSeconds(textData.timestamp_end) <= end &&
              //   'text-white bg-[#E05044]',
            )}
          >
            <span className=""> </span>
            <span
              style={{ wordBreak: 'break-word' }}
              key={`text-${textData?.timestamp_start}`}
              id={`text-id-${textData?.timestamp_start}`}
              className={cn(
                'rounded-[4px] px-[1px] cursor-pointer relative',
                isHighlightedText &&
                  activeWordKey?.timestamp_start === textData.timestamp_start &&
                  timestampToSeconds(textData.timestamp_start) >= start &&
                  timestampToSeconds(textData.timestamp_end) <= end &&
                  'text-white bg-[#E05044]',
                isSaving && 'opacity-[0.5]',

                // isHighlightedText &&
                //   activeWordKey?.timestamp_start ===
                //     textData?.timestamp_start &&
                //   activeWordKey?.timestamp_text === textData?.timestamp_text &&
                //   'text-white bg-[#E05044]',
              )}
              onClick={() => {
                jumpTime({
                  time: timestampToSeconds(textData?.timestamp_start),
                  pauseVideo: true,
                });
                // handleMoveTime({
                //   time: timestampToSeconds(textData?.timestamp_start),
                // });
              }}
            >
              {textData?.timestamp_text?.trim()}
            </span>
          </span>
        );
      });
    }
  }, [timestamp_start, timestamp_end, getWordsArray, activeWordKey, isSaving]);

  const handleEditMode = useCallback(() => {
    setIsVideoPlaying(false);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: false,
    // });
  }, []);

  const handleOnInputChange = (e: any) => {
    const value = e.currentTarget.innerText
      .replace(/\n/g, '')
      .replace(/^\s+/, '');

    // console.log(e.currentTarget.innerText);
    resetReactVirtualized();
    setEditInfo(value);
  };

  const editableRef = useRef(null);

  const handleSubmit = async () => {
    // setIsEditing(false);

    if (!editInfo || editInfo === timestamp_text) {
      setEditInfo(timestamp_text);
      setIsEditing(false);
      return;
    }

    const transcriptionSegment = transcriptDetails
      ? (transcriptDetails[segment_idx] as any).segments
      : [];

    // const getSegment = transcriptionSegment.flatMap(
    //   (item: any) => item.segments,
    // );

    // console.log({ transcriptionSegment });

    const chunkEditTexts = transcriptionSegment.map((_: any, index: number) => {
      const editedInfo = editInfo
        .split(' ')
        .slice(
          index *
            Math.ceil(editInfo.split(' ').length / transcriptionSegment.length),
          (index + 1) *
            Math.ceil(editInfo.split(' ').length / transcriptionSegment.length),
        )
        .join(' ');

      return editedInfo;
    });

    // console.log({ chunkEditTexts });
    // console.log(transcriptionSegment.length);
    // console.log({
    //   wordLength: editInfo.split(' ').length,
    //   divide: editInfo.split(' ').length / transcriptionSegment.length,
    // });

    const filterEmptySegment = transcriptionSegment.filter(
      (_: any, index: number) => {
        if (chunkEditTexts[index] !== '') return transcriptionSegment;

        return index !== chunkEditTexts.length - 1;
        // return transcriptionSegment;
      },
    );

    const chunkEditText = filterEmptySegment
      .map((_: any, index: number) => {
        const editedInfo = editInfo
          .split(' ')
          .slice(
            index *
              Math.ceil(editInfo.split(' ').length / filterEmptySegment.length),
            (index + 1) *
              Math.ceil(editInfo.split(' ').length / filterEmptySegment.length),
          )
          .join(' ');

        return editedInfo;
      })
      .map((item: string, index: number) => {
        const words = item.split(' ');
        // console.log({ index, words });
        const start = timestampToSeconds(
          filterEmptySegment[index].timestamp_start,
        );
        const end = timestampToSeconds(filterEmptySegment[index].timestamp_end);
        const totalDuration = end - start;
        const wordDuration = totalDuration / words.length;
        const wordSegments: IWordSegments[] = words.map(
          (word: any, idx: number) => {
            const segmentStart = start + idx * wordDuration;
            const segmentEnd = segmentStart + wordDuration;

            return {
              timestamp_end: convertSecondsToTimestamp(segmentEnd),
              timestamp_start: convertSecondsToTimestamp(segmentStart),
              confidence: 1.0, // example value
              timestamp_text: word,
              word_segment_idx: idx,
            };
          },
        );

        return {
          words: wordSegments,
          timestamp_text: item,
          segment_idx: filterEmptySegment[index].segment_idx,
          timestamp_end: filterEmptySegment[index].timestamp_end,
          timestamp_start: filterEmptySegment[index].timestamp_start,
          _id: filterEmptySegment[index]._id,
        };
      })
      .filter((i: any) => i.timestamp_text !== '');

    const updatedSegment = {
      ...data,
      segments: chunkEditText,
      text: editInfo,
      timestamp_text: editInfo,
    };

    const updatedTranscriptDetails = transcriptDetails.map(
      (item: any, index: any) => {
        if (index === segment_idx) {
          return updatedSegment;
        }
        return item;
      },
    );

    // const getLocalTranscriptionFilter = transcription?.filter(
    //   (_, index) => index === transcription_segment,
    // );

    // const getLocalTranscriptionSegment = getLocalTranscriptionFilter?.map(
    //   (item) => {
    //     const newSegments = item.segments.map((segment) => {
    //       const findChunk = chunkEditText.filter(
    //         (chunk: any) => chunk.segment_idx === segment.segment_idx,
    //       );

    //       if (findChunk.length === 1) {
    //         return findChunk[0];
    //       }
    //       return segment;
    //     });
    //     return {
    //       ...item,
    //       segments: newSegments,
    //       text: newSegments
    //         .map((segment) => segment.timestamp_text)
    //         .join(' '),
    //     };
    //   },
    // );

    // const updatedLocalTranscriptionSegment = transcription?.map(
    //   (item, index) => {
    //     if (index === transcription_segment) {
    //       return getLocalTranscriptionSegment
    //         ? getLocalTranscriptionSegment[0]
    //         : item;
    //     }
    //     return item;
    //   },
    // );

    // if (setTranscription) {
    //   setTranscription(updatedTranscriptDetails);
    // }
    // setTranscriptDetails(updatedTranscriptDetails);

    // persistVideoData('files', processId || '', {
    //   ...transcodedData,

    //   transcript: updatedLocalTranscriptionSegment,
    // });

    const updatedSegmentIndexToPersist = updatedTranscriptDetails.find(
      (item: any) => item.segment_idx === segment_idx,
    );

    setisSaving(true);
    persistVideoTranscriptIDB(
      processId || '',
      null,
      numberpagescached,
      updatedTranscriptDetails || [],
    ).then(() => {
      if (processId) {
        // UNABLE TO UPDATE TRANSCRIPT IN BULK USING PARAMS
        // console.log(updatedSegmentIndexToPersist);
        updateTranscript({
          process_id: processId,
          transcribe_timestamps: updatedSegmentIndexToPersist.segments,
        })
          .then(() => {
            setisSaving(false);
            setIsEditing(false);
            if (setTranscription) {
              setTranscription(updatedTranscriptDetails);
            }
          })
          .catch(() => {
            setisSaving(false);
            if (setTranscription) {
              setTranscription(updatedTranscriptDetails);
            }
          });
      }
    });
  };

  const handleKeyEvent = async (
    event: React.KeyboardEvent<HTMLParagraphElement>,
  ) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSubmit();
    }
  };

  // const [motionStyle, setMotionStyle] = useState({
  //   width: 0,
  //   left: 0,
  //   top: 0,
  //   height: 0,
  // });

  // useEffect(() => {
  //   const activeElement = document.getElementById(
  //     `text-id-${activeWordKey?.timestamp_start}`,
  //   );

  //   const parent = activeElement?.parentElement;

  //   if (parent) {
  //     setMotionStyle({
  //       width: parent.offsetWidth,
  //       left: parent.offsetLeft,
  //       top: parent.offsetTop + 2,
  //       height: 20,
  //     });
  //   }

  //   // const allElements = parent?.querySelectorAll('[id^="text-id-"]');

  //   // console.log(allElements);

  //   // if (allElements) {
  //   //   allElements.forEach((element) => {
  //   //     if (element === activeElement) {
  //   //       element.style.color = 'white';
  //   //     } else {
  //   //       element.style.color = 'black';
  //   //     }
  //   //   });
  //   // }
  // }, [activeWordKey]);

  useEffect(() => {
    if (isEditing) {
      const editableElement = document.querySelector(
        '#editable-transcript',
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

  useEffect(() => {
    if (isSaving && editableRef.current) {
      (editableRef.current as HTMLElement).blur();
    }
  }, [isSaving]);

  // console.log(isSaving);

  return (
    <div
      className={cn(
        'pt-4 pb-4 flex items-start px-10 bg-blue-500/0 min-w-0',
        selectedLanguageValue && 'w-[100%]',
        makewithairoute && 'px-0 pt-0',
      )}
    >
      <div className="bg-red-500/0 w-full">
        <div>
          <p
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] bg-blue-500/0 w-full break-words isolate relative text-text-paragraph min-w-0',
              active === timestamp_start &&
                !isHighlightedText &&
                'font-semibold',
            )}
            onClick={() => {
              if (!isSaving) {
                setIsEditing(true);
                if (videoJSPlayerRef) {
                  videoJSPlayerRef.pause();
                }
              }
              // setEditInfo(timestamp_text);
            }}
            onBlur={handleSubmit}
            onKeyDown={handleKeyEvent}
            // style={{ wordSpacing: '-2rem' }}
          >
            {!isEditing ? (
              <div className="w-full flex flex-row flex-wrap">
                {getGroupTranscription}
              </div>
            ) : (
              <>
                <ContentEditable
                  id="editable-transcript"
                  innerRef={editableRef}
                  className={cn(
                    'outline-none min-h-[2rem]',
                    isSaving && 'opacity-50 pointer-events-none cursor-default',
                  )}
                  html={editInfo}
                  onChange={handleOnInputChange}
                  onKeyDown={handleEditMode}
                />
                {isSaving && (
                  <AnimatedLoader
                    className="!me-0 flex-shrink-0 ml-auto absolute right-0"
                    color="black"
                    height="20px"
                    width="20px"
                  />
                )}
              </>
            )}

            {/* {active === timestamp_start && (
                <motion.span
                  ref={animationRef}
                  // animate={motionStyle}
                  className={cn(
                    'absolute bg-red-500 -z-10 h-8 transition-all ease-out duration-300 shadow-sm',
                  )}
                />
              )} */}
            {active === timestamp_start && (
              <motion.span
                ref={animationRef}
                // animate={motionStyle}
                className={cn(
                  'absolute bg-red-500 -z-10 transition-all ease-out duration-300 shadow-sm',
                )}
              />
            )}
          </p>

          <div className="flex items-center mt-4 gap-2 bg-red-400/0">
            <ArrowLeftTriangle
              className={cn(
                'w-3 text-black',
                theme !== 'light' && 'text-[#C4C4C4]',
              )}
            />
            <p
              className={cn(
                'text-[0.75rem] text-black',
                theme !== 'light' && 'text-[#C4C4C4]',
              )}
            >
              {timestamp_end}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoSingleTranscript);
