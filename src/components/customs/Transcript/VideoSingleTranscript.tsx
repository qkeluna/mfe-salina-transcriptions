/* eslint-disable react/no-array-index-key */
/* eslint-disable no-restricted-syntax */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-plusplus */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';
import { useTheme } from '@/components/ui/theme-provider';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import useMoveTime from '@/hooks/useMoveTime';
import { persistVideoTranscriptIDB } from '@/lib/helpers/localforagehelper';
import {
  confidenceColor,
  convertSecondsToTimestamp,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  ISegments,
  IWordSegments,
  useVideoStore,
} from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import ContentEditable from 'react-contenteditable';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { TranscriptByParagraphs } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import VideoHighlightedTranscript from './VideoHighlightedTranscript';

interface SingleTranscriptProps {
  // data: {
  //   proofread: boolean;
  //   segment_idx: number;
  //   timestamp_cpl: number;
  //   timestamp_cpm: number;
  //   timestamp_cps: number;
  //   timestamp_end: string;
  //   timestamp_start: string;
  //   timestamp_text: string;
  //   transcription_segment: number;
  //   segments: ISegments[];
  // };
  active: string | undefined;
  paragraphsData: TranscriptByParagraphs;
  setIsTyping: (isTyping: boolean) => void;
}

/**
 * Render the single video transcript segment.
 * @param {Object} data - The transcript data containing segment details.
 * @param {string | undefined} active - The currently active segment identifier.
 */
const VideoSingleTranscript = ({
  // data,
  active,
  paragraphsData,
  setIsTyping,
}: SingleTranscriptProps) => {
  const animationRef = useRef<HTMLSpanElement | null>(null);

  // const {
  //   timestamp_end,
  //   timestamp_text,
  //   timestamp_start,
  //   segment_idx,
  //   segments,
  // } = data;

  const { timestamp_end, timestamp_start } = paragraphsData;

  const timestamp_text = paragraphsData.words
    ?.map((item) => item.timestamp_text)
    .filter((word) => word !== '') // Filters out empty strings and spaces
    .join(' ');

  // console.log(`${paragraphsData._id} - ${timestamp_text}`);

  const { pathname } = useLocation();
  const { updateTranscript } = syncTranscript();

  const makewithsalinaroute = pathname.includes('makewithsalina');
  const { selectedLanguageValue } = useTranslatedStore([
    'selectedLanguageValue',
  ]);

  const {
    scanTextForHighlights,
    renderHighlightedText,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('original');

  const { videoCurrentTime, videoJSPlayerRef } = videoPlayerStore([
    'videoCurrentTime',
    'videoJSPlayerRef',
  ]);
  const { numberpagescached } = useVideoStore(['numberpagescached']);
  const {
    transcriptDetails,
    selectedHighlightOption,
    setIsTranscriptEditing,
    isTranscriptEditing,
  } = transcribeStore([
    'transcriptDetails',
    'selectedHighlightOption',
    'setIsTranscriptEditing',
    'isTranscriptEditing',
  ]);
  const { resetReactVirtualized } = useReactVirtualizeHelpers();
  const { setTranscription } = useVideoStore(['setTranscription']);
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  // const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState(timestamp_text);
  const { getActiveWordSegment1 } = useActiveKeyWord();
  const { jumpTime, videoControls } = useMoveTime();
  const [isSaving, setisSaving] = useState<boolean>(false);
  const { theme } = useTheme();

  const editableRef = useRef<HTMLDivElement>(null);

  const getWordsArray = useMemo(() => {
    const wordsArray = paragraphsData.words || [];

    return wordsArray;
  }, [paragraphsData]);

  const activeWordKey = useMemo(() => {
    if (getWordsArray && getWordsArray.length > 0) {
      return getActiveWordSegment1({
        time: videoCurrentTime,
        wordSegments: getWordsArray.filter((item) => item != null),
        isPrev: true,
      });
    }
  }, [videoCurrentTime, getWordsArray]);

  /**
   * Generate a group transcription by filtering words within the specified timestamp range.
   * Maps the filtered words to a span element for rendering.
   *
   * @returns {JSX.Element[]} An array of span elements representing the words within the timestamp.
   */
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
        return (
          <span
            key={`word-level-transcript-${textData?.timestamp_start}-${i}`}
            className={cn(
              ' px-[1px] break-words min-w-0',

              selectedHighlightOption === 'option3' &&
                activeWordKey?.timestamp_start! >= textData.timestamp_start &&
                timestampToSeconds(textData.timestamp_start) >= start &&
                timestampToSeconds(textData.timestamp_end) <= end &&
                'text-white bg-[#E05044]',
            )}
          >
            <span className=""> </span>
            <span
              style={{ wordBreak: 'break-word' }}
              key={`text-${textData?.timestamp_start}`}
              id={`text-id-${textData?.timestamp_start}`}
              className={cn(
                'rounded-[4px] px-[1px] cursor-pointer relative hover:bg-accent-main hover:text-white', // TODO: remove hover when editing
                confidenceColor(textData?.confidence || 100, theme),
              )}
              onClick={() => {
                jumpTime({
                  time: timestampToSeconds(textData?.timestamp_start),
                });
                videoControls({
                  play: false,
                });
              }}
            >
              {textData?.timestamp_text?.trim()}
            </span>
          </span>
        );
      });
    }
  }, [
    timestamp_start,
    timestamp_end,
    getWordsArray,
    activeWordKey,
    isSaving,
    selectedHighlightOption,
    videoJSPlayerRef,
  ]);

  const handleOnInputChange = (e: any) => {
    setIsTyping(true);
    resetReactVirtualized();
    // resetReactVirtualized({ rowIndex: segment_idx });
    const value = e.currentTarget.innerHTML;
    setEditInfo(value);
    console.log('value', value);
  };

  /**
   * Submits the edited transcript information.
   * If the editInfo is empty or unchanged, it resets the editInfo and exits editing mode.
   * Otherwise, it processes the transcription segments, updates the relevant segments,
   * and persists the changes to the database.
   */
  const handleSubmit = async () => {
    if (!editInfo || editInfo === timestamp_text) {
      setEditInfo(timestamp_text);
      // setIsEditing(false);
      // setIsTranscriptEditing(false);
      // return;
    }

    // const transcriptionSegment = transcriptDetails
    //   ? (transcriptDetails[segment_idx] as any).segments
    //   : [];

    // const chunkEditTexts = transcriptionSegment.map((_: any, index: number) => {
    //   const editedInfo = editInfo
    //     .split(' ')
    //     .slice(
    //       index *
    //         Math.ceil(editInfo.split(' ').length / transcriptionSegment.length),
    //       (index + 1) *
    //         Math.ceil(editInfo.split(' ').length / transcriptionSegment.length),
    //     )
    //     .join(' ');

    //   return editedInfo;
    // });

    // const filterEmptySegment = transcriptionSegment.filter(
    //   (_: any, index: number) => {
    //     if (chunkEditTexts[index] !== '') return transcriptionSegment;

    //     return index !== chunkEditTexts.length - 1;
    //   },
    // );

    // const chunkEditText = filterEmptySegment
    //   .map((_: any, index: number) => {
    //     const editedInfo = editInfo
    //       .split(' ')
    //       .slice(
    //         index *
    //           Math.ceil(editInfo.split(' ').length / filterEmptySegment.length),
    //         (index + 1) *
    //           Math.ceil(editInfo.split(' ').length / filterEmptySegment.length),
    //       )
    //       .join(' ');

    //     return editedInfo;
    //   })
    //   .map((item: string, index: number) => {
    //     const words = item.split(' ');
    //     const start = timestampToSeconds(
    //       filterEmptySegment[index].timestamp_start,
    //     );
    //     const end = timestampToSeconds(filterEmptySegment[index].timestamp_end);
    //     const totalDuration = end - start;
    //     const wordDuration = totalDuration / words.length;
    //     const wordSegments: IWordSegments[] = words.map(
    //       (word: any, idx: number) => {
    //         const segmentStart = start + idx * wordDuration;
    //         const segmentEnd = segmentStart + wordDuration;

    //         return {
    //           timestamp_end: convertSecondsToTimestamp(segmentEnd),
    //           timestamp_start: convertSecondsToTimestamp(segmentStart),
    //           confidence: 1.0, // example value
    //           timestamp_text: word,
    //           word_segment_idx: idx,
    //         };
    //       },
    //     );

    //     return {
    //       _id: filterEmptySegment[index]._id,
    //       timestamp_text: item,
    //       segment_idx: filterEmptySegment[index].segment_idx,
    //       timestamp_end: filterEmptySegment[index].timestamp_end,
    //       timestamp_start: filterEmptySegment[index].timestamp_start,
    //       words: wordSegments,
    //     };
    //   })
    //   .filter((i: any) => i.timestamp_text !== '');

    // const updatedSegment = {
    //   ...data,
    //   segments: chunkEditText,
    //   // text: editInfo,
    //   timestamp_text: editInfo,
    // };

    // const updatedTranscriptDetails = transcriptDetails.map(
    //   (item: any, index: any) => {
    //     if (index === segment_idx) {
    //       return updatedSegment;
    //     }
    //     return item;
    //   },
    // );

    // const updatedSegmentIndexToPersist = updatedTranscriptDetails.find(
    //   (item: any) => item.segment_idx === segment_idx,
    // );

    // setisSaving(true);
    // persistVideoTranscriptIDB(
    //   processId || '',
    //   null,
    //   numberpagescached,
    //   updatedTranscriptDetails || [],
    // ).then(() => {
    //   if (processId) {
    //     updateTranscript({
    //       process_id: processId,
    //       transcribe_timestamps: updatedSegmentIndexToPersist.segments,
    //     })
    //       .then(() => {
    //         setisSaving(false);
    //         setIsEditing(false);
    //         if (setTranscription) {
    //           setTranscription(updatedTranscriptDetails);
    //         }
    //       })
    //       .catch(() => {
    //         setisSaving(false);
    //         if (setTranscription) {
    //           setTranscription(updatedTranscriptDetails);
    //         }
    //       });
    //   }
    // });
  };

  // const [initialContent, setInitialContent] = useState<string>(
  //   'hello <span >worlds <span> <span/> <span class="bg-red-500 text-white">worlds</span></span> buy <span >worlds <span> <span/> <span class="bg-red-500 text-white">worlds</span></span> asdasd <span >worlds <span> <span/> <span class="bg-red-500 text-white">worlds</span></span> <span >worlds <span> <span/> <span class="bg-red-500 text-white">worlds</span></span>',
  // );

  // const handleKeyEvent = async (
  //   event: React.KeyboardEvent<HTMLParagraphElement>,
  // ) => {
  //   if (event.key === 'Enter') {
  //     event.preventDefault();
  //     handleSubmit();
  //   }
  // };

  const renderTranscript = () => {
    if (isTranscriptEditing) {
      return (
        <>
          <ContentEditable
            id="editable-transcript"
            innerRef={editableRef}
            className={cn(
              'outline-none min-h-[2rem]',
              isSaving && 'opacity-50 pointer-events-none cursor-default',
            )}
            html={editInfo || ''}
            onChange={handleOnInputChange}
            onBlur={() => setIsTyping(false)}
          />
          {/* <div
            ref={editableRef}
            onInput={handleOnInputChange}
            contentEditable
            onBlur={() => setIsTyping(false)}
            // onMouseUp={handleHighlight}
            className={cn(
              'outline-none min-h-[2rem] text-text-paragraph',
              isSaving && 'opacity-50 pointer-events-none cursor-default',
            )}
            suppressContentEditableWarning
          /> */}
          {isSaving && (
            <AnimatedLoader
              className="!me-0 flex-shrink-0 ml-auto absolute right-0"
              color="black"
              height="20px"
              width="20px"
            />
          )}
        </>
      );
    }

    if (active === timestamp_start) {
      return (
        <VideoHighlightedTranscript
          getWordsArray={getWordsArray}
          timestamp_end={timestamp_end}
          timestamp_start={timestamp_start}
          isSaving={isSaving}
        />
      );
    }

    // if (searchQuery) {
    //   return (
    //     <div>
    //       {renderHighlightedText(data.timestamp_text, data.segment_idx)}
    //     </div>
    //   );
    // }

    return (
      <div className="w-full flex flex-row flex-wrap">
        {getGroupTranscription}
      </div>
    );
  };

  useEffect(() => {
    if (transcriptDetails?.length) {
      scanTextForHighlights(transcriptDetails, searchQuery, 'segment_idx');
    }
  }, [transcriptDetails, searchQuery, isMatchCase]);

  // useEffect(() => {
  //   if (editableRef.current) {
  //     editableRef.current.innerHTML = editInfo || '';
  //   }
  // }, [editInfo, isTranscriptEditing]);

  // useEffect(() => {
  //   if (isEditing) {
  //     const editableElement = document.querySelector(
  //       '#editable-transcript',
  //     ) as HTMLElement;
  //     if (editableElement) {
  //       editableElement.focus();
  //       const range = document.createRange();
  //       range.selectNodeContents(editableElement);
  //       range.collapse(false);

  //       const selection = window.getSelection();
  //       selection?.removeAllRanges();
  //       selection?.addRange(range);
  //     }
  //   }
  // }, [isEditing]);

  useEffect(() => {
    if (isSaving && editableRef.current) {
      (editableRef.current as HTMLElement).blur();
    }
  }, [isSaving]);

  return (
    <div
      className={cn(
        'pt-4 pb-4 flex items-start px-10 bg-blue-500/0 min-w-0',
        selectedLanguageValue && 'w-[100%]',
        makewithsalinaroute && 'px-0 pt-0',
      )}
    >
      <div className="bg-red-500/0 w-full">
        <div>
          <p
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] bg-blue-500/0 w-full break-words isolate relative text-text-paragraph min-w-0',
              active === timestamp_start &&
                (!selectedHighlightOption ||
                  selectedHighlightOption === 'off') &&
                'font-semibold',
            )}
            onClick={() => {
              if (!isSaving && videoJSPlayerRef) {
                videoJSPlayerRef.pause();
              }
            }}
          >
            {renderTranscript()}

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

          <div className="flex items-center justify-between">
            <div className="flex items-center mt-4 gap-2">
              <Icon.ArrowLeftTriangle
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

            <div className={cn('flex items-center mt-4 gap-2', '')}>
              <p className="font-[400] text-[10px] text-[#64748b]">
                {
                  timestamp_text?.split(' ').filter((item) => item !== '')
                    .length
                }
                wc
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // return <div>{paragraphsData._id}</div>;
};

export default memo(VideoSingleTranscript);
