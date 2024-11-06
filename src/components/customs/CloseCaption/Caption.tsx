/* eslint-disable no-unneeded-ternary */
/* eslint-disable jsx-a11y/no-autofocus */
/* eslint-disable no-plusplus */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable @typescript-eslint/naming-convention */
import ArrowLeftTriangle from '@/assets/icons/ArrowLeftTriangle';
import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import { useChapterStatus } from '@/hooks/useChapterStatus';
import useTranslate from '@/hooks/useTranslate';
import { useVideo } from '@/hooks/useVideo';
import { MAXIMUM_CHARACTERS_CLOSECAPTION } from '@/lib/constants';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { ITranscriptTimestamps, IUpdateSegment } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useChapterStore } from '@/zustand/stores/chapterStore';
import { useTimelineStore } from '@/zustand/stores/timelineStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import useMoveTime from '@/hooks/useMoveTime';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import Action from './Action';
import CaptionSmallPills from './CaptionSmallPills';
import TimeStamps from './TimeStamps';

interface CaptionProps {
  captionDetails: ITranscriptTimestamps;
  TranslatedSegmentId: string;
  previousCaptionDetails: ITranscriptTimestamps;
  nextCaptionDetails: ITranscriptTimestamps;
  active: string | undefined;
}

const Caption = ({
  captionDetails,
  active,
  previousCaptionDetails,
  nextCaptionDetails,
  TranslatedSegmentId,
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
  } = captionDetails;

  const { timestamp_end: previousTimeEnd } = previousCaptionDetails;
  const { timestamp_start: nextTimeStart } = nextCaptionDetails;
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInChapter = pathname.includes('chapter');
  const isSharedVideo = pathname === '/video/shared';
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const translationLanguageCodeFromParams = searchParams.get(
    'translationLanguage',
  );
  const translationServiceFromParams = searchParams.get('translationService');
  const { activeWordKey } = useActiveKeyWord();
  const { updateSegment } = useUpdateTimestamp();
  const { waveformIsReady } = useTimelineStore(['waveformIsReady']);
  const { getOnDemandTranslate } = useTranslateQuery();

  const { updateTranslatedSegment } = useTranslateService();

  const { showTranslatedTranscript } = useTranslate();
  const { activeChapter, chapter } = useChapterStore([
    'activeChapter',
    'chapter',
  ]);
  const {
    mutateAsync: mutateUpdateTimestamp,
    isLoading: isUpdateTimestampLoading,
  } = useMutation(updateSegment);

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState({
    text: timestamp_text,
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  });
  // const { setIsVideoPlaying, isVideoPlaying, playerRef, setVideoCurrentTime } =
  //   videoPlayerStore([
  //     'setIsVideoPlaying',
  //     'isVideoPlaying',
  //     'playerRef',
  //     'setVideoCurrentTime',
  //   ]);
  const {
    wordTranscriptDetails,
    isHighlightedText,
    // setIsScrolling,
    selectedCCToShow,
    videoDetails,
  } = transcribeStore([
    'wordTranscriptDetails',
    'isHighlightedText',
    'selectedCCToShow',
    'videoDetails',
  ]);

  const { getVideoDetails, getTranscript } = useVideo();

  const {
    hideTranslatedData,
    setOnDemandTranslation,
    isTranslatingTranscript,
  } = useTranslatedStore([
    'setOnDemandTranslation',
    'isTranslatingTranscript',
    'hideTranslatedData',
  ]);

  const initialPayload = {
    process_id: processId!,
    segment_id: _id!,
  };

  const { isInCurrentChapter, currentChapterIndex } = useChapterStatus(
    timestamp_start,
    timestamp_end,
    chapter.chapterize,
    activeChapter,
  );

  const { jumpTime } = useMoveTime();

  const moveCurrentTime = (timestamp: string) => {
    const time = timestampToSeconds(timestamp) + 0.01;
    // let fixedTime = Number(time.toFixed(2));

    // if (fixedTime < 1) {
    //   fixedTime = 1;
    // }

    // playerRef.current?.seekTo(fixedTime);
    // setVideoCurrentTime(fixedTime);
    // setIsVideoPlaying(isVideoPlaying);

    jumpTime({ time, pauseVideo: true });
    // setVideoPlayer({
    //   ...videoPlayer,
    //   // videoCurrentTime: fixedTime,
    //   videoIsPlaying: videoPlayer.videoIsPlaying,
    // });
  };

  // const activeWordKey: any = useMemo(() => {
  //   const item = wordTranscriptDetails?.find((word) =>
  //     isInBetweenCurrent(
  //       word.timestamp_start,
  //       word.timestamp_end,
  //       videoPlayer.videoCurrentTime,
  //     ),
  //   );

  //   return item;
  // }, [videoPlayer.videoCurrentTime]);

  const handleOnDemandTranslate = async ({
    text,
  }: {
    text: string;
    segment_id: string;
  }) => {
    if (!translationServiceFromParams || !translationLanguageCodeFromParams)
      return;

    try {
      const response = await getOnDemandTranslate({
        model: translationServiceFromParams!,
        source_lang: videoDetails?.transcript_detected_iso_code! || 'en',
        target_lang: translationLanguageCodeFromParams!,
        text,
      });

      await updateTranslatedSegment({
        process_id: processId!,
        segment_id: TranslatedSegmentId!,
        segment_text: response.data.translated_text,
        language_code: response.data.target_lang!,
        translated_by: translationServiceFromParams!,
      });

      showTranslatedTranscript({
        target_translation_iso_code: translationLanguageCodeFromParams!,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateTimestamp = (payload: IUpdateSegment) => {
    setIsEditing(false);
    mutateUpdateTimestamp(
      // { ...payload, process_id: processId as string },
      { ...payload },
      {
        onSuccess: async () => {
          await getVideoDetails({ isChunking: true });
          await getTranscript(30);
          setIsEditing(false);

          setEditInfo((prev) => ({
            ...prev,
            wps: 0,
            wpm: 0,
            cps: 0,
            cpm: 0,
            cpl: 0,
          }));

          if (payload.segment_text) {
            setOnDemandTranslation({
              inProgress: true,
              id: TranslatedSegmentId!,
            });

            handleOnDemandTranslate({
              text: payload.segment_text!,
              segment_id: TranslatedSegmentId,
            });
          }
        },
        onError: (error) => {
          setIsEditing(false);
          setEditInfo((prev) => ({
            ...prev,
            text: timestamp_text,
          }));

          console.error(error);
        },
      },
    );
  };

  const handleSubmit = async () => {
    const trimmedValue = editInfo.text.trim();
    setIsEditing(false);
    // setIsScrolling(true);

    if (timestamp_text === editInfo.text || trimmedValue === '') {
      setIsEditing(false);
      setEditInfo((prev) => ({
        ...prev,
        text: timestamp_text,
      }));
      return;
    }

    handleUpdateTimestamp({
      ...initialPayload,
      segment_text: trimmedValue!,
    });
  };

  const handleKeyEvent = async (
    event: React.KeyboardEvent<HTMLParagraphElement>,
  ) => {
    if (event.key === 'Enter') {
      handleSubmit();
      // event.preventDefault();
    }
  };

  const handleEditInfoChange = () => {
    // setIsScrolling(false);
  };

  const handleOnInputChange = (e: any) => {
    // e.preventDefault();
    // if (e.currentTarget.innerText.trim() === '') return;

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

  // const getSegments = (start: string) => {
  //   const segmentStart = timestampToSeconds(start);

  //   const segment = chapter.chapterize?.find(
  //     (word) => segmentStart === timestampToSeconds(word.timestamp_start),
  //   );
  //   return segment || null;
  // };

  // console.log(getSegments(timestamp_start));

  const getGroupTranscription = () => {
    const start = timestampToSeconds(timestamp_start);
    const end = timestampToSeconds(timestamp_end);

    const wordsWithinTimestamp = wordTranscriptDetails?.filter(
      (word: any) =>
        timestampToSeconds(word.timestamp_start) >= start &&
        timestampToSeconds(word.timestamp_end) <= end,

      //   (timestampToSeconds(word.timestamp_start) >= start &&
      //   timestampToSeconds(word.timestamp_start) <= end) ||
      // (timestampToSeconds(word.timestamp_end) >= start &&
      //   timestampToSeconds(word.timestamp_end) <= end)
    );

    return wordsWithinTimestamp?.map((textData: any) => {
      return (
        <span
          className={cn(
            '',
            // activePrevKey?.word_segment_idx! > textData?.word_segment_idx &&
            //   'text-white bg-[#E05044] ',
          )}
        >
          <span className=""> </span>
          <span
            key={`text-${textData.word_segment_idx}`}
            id={`text-id-${textData?.timestamp_start}`}
            className={cn(
              'rounded-[2px] px-[1px]',
              isHighlightedText &&
                activeWordKey?.word_segment_idx ===
                  textData?.word_segment_idx &&
                'text-white bg-[#E05044]',
            )}
            onClick={() => {
              if (isSharedVideo) return;
              if (isEditing) return;
              setIsEditing(true);
              setEditInfo((prev) => ({
                ...prev,
                text: timestamp_text,
              }));

              moveCurrentTime(textData?.timestamp_start);
            }}
          >
            {textData.timestamp_text.trim()}
          </span>
        </span>
      );
    });
  };

  const renderText = () => {
    if (videoDetails?.is_youtube_cc && editInfo.text) {
      return editInfo.text;
    }

    if (!editInfo.text) {
      return (
        <span className="text-xs opacity-40 font-semibold">
          [add caption here]
        </span>
      );
    }

    return getGroupTranscription();
  };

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
        'bg-red-500/0 py-[8px] w-full relative min-w-0 px-10',
        (makewithairoute || isInChapter) && 'px-6',
        isInChapter && isInCurrentChapter ? 'bg-neutral-100' : 'bg-transparent',
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-2 w-full bg-blue-500/0 h-full',
          // translationTargetLanguage.label && !hideTranslatedData && 'w-[100%]',
        )}
      >
        <div className="flex items-center gap-4 pb-[.5rem] bg-blue-500/0 w-[100%]">
          {isInChapter && (
            <p
              className={cn(
                'font-semibold text-[0.938rem] text-black bg-neutral-100 px-2 h-fit rounded-full mt-1',
                isInCurrentChapter && 'bg-primary-500 text-white',
              )}
            >
              {currentChapterIndex}
            </p>
          )}

          <p
            className={cn(
              'font-[600] text-[14px] text-text-paragraph',
              isInChapter && 'hidden',
            )}
          >
            {segment_idx !== null &&
              (segment_idx + 1).toString().padStart(3, '0')}
          </p>

          <ArrowLeftTriangle className="w-3 flex-shrink-0 text-text-paragraph" />

          <p
            // ref={contentEditableRef}
            className={cn(
              'font-normal text-[0.938rem] leading-[1.75rem] w-[80%] cursor-pointer bg-green-500/0 break-words focus-visible:bg-transparent outline-none text-text-paragraph',
              (!waveformIsReady || isTranslatingTranscript) &&
                'pointer-events-none',
              active === timestamp_start &&
                !isHighlightedText &&
                selectedCCToShow && // !== translated
                'font-semibold',
              isEditing && 'outline-1 cursor-text ',
            )}
            onClick={() => {
              if (isSharedVideo) return;
              if (isEditing) return;
              setIsEditing(true);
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
            {isSharedVideo ? (
              timestamp_text
            ) : (
              <>
                {!isEditing && renderText()}
                {isEditing && (
                  <ContentEditable
                    id="editable-closeCaption"
                    className="outline-none min-h-min"
                    html={editInfo.text}
                    onChange={handleOnInputChange}
                    onKeyDown={handleEditInfoChange}
                  />
                )}
              </>
            )}
          </p>

          {isUpdateTimestampLoading && (
            <AnimatedLoader className="text-text-paragraph" />
          )}
        </div>

        <div
          className={cn(
            'flex justify-between items-center min-h-[2.3rem] bg-green-500/0 mt-auto',
            isInChapter && 'ml-9',
          )}
        >
          <div className="flex flex-wrap items-center gap-5">
            <div className={cn('')}>
              <TimeStamps
                nextStart={nextTimeStart}
                prevEnd={previousTimeEnd}
                handleUpdateTimestamp={handleUpdateTimestamp}
                payload={{ ...initialPayload, timestamp_end, timestamp_start }}
                // onClick={moveCurrentTime}
                start={timestamp_start}
                end={timestamp_end}
              />
            </div>

            {/* translationTargetLanguage.label && !hideTranslatedData */}

            <div
              className={cn(
                '',
                (!hideTranslatedData || makewithairoute) &&
                  'group-hover:hidden',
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

          <div className={cn('hidden ', !isSharedVideo && 'group-hover:block')}>
            <Action
              TranslatedSegmentId={TranslatedSegmentId}
              captionDetails={captionDetails}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Caption;
