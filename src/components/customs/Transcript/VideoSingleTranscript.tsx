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
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { useActiveKeyWord } from '@/hooks/useActiveKeyWord';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import useRenderSyncingStatus from '@/hooks/useRenderSyncingStatus';
import {
  addWhiteSpaces,
  confidenceColor,
  confidenceColorForTiptap,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { TranscriptByParagraphs } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { transcriptionStore } from '@/zustand/stores/transcriptionStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import LazyLoader from '../LazyLoader/LazyLoader';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';
import MissingTranscriptButton from './MissingTranscriptButton';
import VideoHighlightedTranscript from './VideoHighlightedTranscript';

interface SingleTranscriptProps {
  active: string | undefined;
  paragraphsData: TranscriptByParagraphs;
  setIsTyping: (isTyping: boolean) => void;
  segmentIndex: number;
  isTyping: boolean;
  virtualizedIndex: number;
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
  segmentIndex,
  isTyping,
  virtualizedIndex,
}: SingleTranscriptProps) => {
  const { timestamp_end, timestamp_start } = paragraphsData;

  const timestamp_text = paragraphsData.words
    ?.map((item) => item.timestamp_text)
    .filter((word) => word !== '') // Filters out empty strings and spaces
    .join(' ');

  const { pathname } = useLocation();

  const makewithsalinaroute = pathname.includes('makewithsalina');
  const { selectedLanguageValue } = useTranslatedStore([
    'selectedLanguageValue',
  ]);

  const {
    scanParagraphsForHighlights,
    renderHighlightedTextForParagraphs,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('original');

  const { videoCurrentTime, videoJSPlayerRef, isVideoPlaying } =
    videoPlayerStore([
      'videoCurrentTime',
      'videoJSPlayerRef',
      'isVideoPlaying',
    ]);
  const {
    selectedHighlightOption,
    addPendingEdit,
    pendingEdits,
    isSavingEdits,
    isTranscriptEditing,
    isWordConfidenceOn,
  } = transcribeStore([
    'selectedHighlightOption',
    'addPendingEdit',
    'isSavingEdits',
    'pendingEdits',
    'isTranscriptEditing',
    'isWordConfidenceOn',
  ]);
  const { transcriptByParagraphs } = transcriptionStore([
    'transcriptByParagraphs',
  ]);

  const [isEditing, setIsEditing] = useState(false);

  // track if the missing transcript is edited manually but not synced to the cloud
  const isMissingAndNotSynced =
    paragraphsData.is_missing_transcript &&
    paragraphsData.syncing_status !== 'edited';

  const { getActiveWordSegment1 } = useActiveKeyWord();
  const { jumpTime, videoControls } = useMoveTime();
  const { theme } = useTheme();
  const { renderSyncingStatus } = useRenderSyncingStatus();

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

  const latestPendingEdit = useMemo(() => {
    if (isTranscriptEditing) {
      const paragraphPendingEdits = pendingEdits[paragraphsData._id!];
      return paragraphPendingEdits?.at(-1);
    }
  }, [pendingEdits, paragraphsData._id, isTranscriptEditing]);

  const [editInfo, setEditInfo] = useState({
    text: getWordsArray
      ?.map((item) => item?.word || item?.timestamp_text)
      .join(' '),
    htmlContent: '',
    isInProgress: false,
  });

  const [isSegmentPlaying, setIsSegmentPlaying] = useState(false);

  // Monitor video time and auto-pause when segment ends
  useEffect(() => {
    if (isSegmentPlaying && isVideoPlaying) {
      const endTime = timestampToSeconds(timestamp_end);

      if (videoCurrentTime >= endTime) {
        setIsSegmentPlaying(false);
        videoControls({
          play: false,
        });
      }
    }
  }, [
    videoCurrentTime,
    isSegmentPlaying,
    isVideoPlaying,
    timestamp_end,
    videoControls,
  ]);

  // reset isSegmentPlaying when video time is outside this segment's range
  useEffect(() => {
    const startTime = timestampToSeconds(timestamp_start);
    const endTime = timestampToSeconds(timestamp_end);

    if (
      isSegmentPlaying &&
      (videoCurrentTime < startTime || videoCurrentTime > endTime)
    ) {
      setIsSegmentPlaying(false);
    }
  }, [videoCurrentTime, timestamp_start, timestamp_end, isSegmentPlaying]);

  /**
   * Generate a group transcription by filtering words within the specified timestamp range.
   * Maps the filtered words to a span element for rendering.
   *
   * @returns {JSX.Element[]} An array of span elements representing the words within the timestamp.
   */
  const getGroupTranscription = useMemo(() => {
    const start = timestampToSeconds(timestamp_start);
    const end = timestampToSeconds(timestamp_end);

    if (getWordsArray) {
      return getWordsArray.map((textData, i: number) => {
        const isHighlightedForOption3 =
          selectedHighlightOption === 'option3' &&
          activeWordKey?.timestamp_start! >= textData.timestamp_start &&
          timestampToSeconds(textData.timestamp_start) >= start &&
          timestampToSeconds(textData.timestamp_end) <= end;

        return (
          <span
            key={`word-level-transcript-${textData?.timestamp_start}-${i}`}
            className={cn(
              'min-w-0 break-words px-[1px]',
              isHighlightedForOption3 && 'bg-[#E05044] text-white',
            )}
          >
            <span className=""> </span>
            <span
              style={{ wordBreak: 'break-word' }}
              key={`text-${textData?.timestamp_start}`}
              id={`text-id-${textData?.timestamp_start}`}
              className={cn(
                'rounded-[4px] px-[1px] text-transcript',
                !isTranscriptEditing &&
                  'relative cursor-pointer hover:bg-accent-main hover:text-white',
                isWordConfidenceOn &&
                  confidenceColor(
                    textData?.confidence || 100,
                    theme,
                    isHighlightedForOption3,
                  ),
                !isTranscriptEditing && isMissingAndNotSynced && 'hidden',
                isTranscriptEditing &&
                  isMissingAndNotSynced &&
                  'text-xs italic opacity-40',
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
              {isTranscriptEditing && isMissingAndNotSynced
                ? 'insert missing transcript'
                : textData?.word || textData?.timestamp_text?.trim()}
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
    selectedHighlightOption,
    videoJSPlayerRef,
    isWordConfidenceOn,
    theme,
    isTranscriptEditing,
  ]);

  // Generates the highlighted HTML for the transcript
  const generateHighlightedHtml = () => {
    if (isTranscriptEditing && isMissingAndNotSynced) {
      return ' ';
    }

    if (!getWordsArray || getWordsArray.length === 0) return timestamp_text;

    return getWordsArray
      .map((textData) => {
        const wordText = textData?.word || textData?.timestamp_text;

        if (isWordConfidenceOn) {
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

  // Handles the input change event for the editable content
  const handleOnInputChange = (text: string, htmlContent: string) => {
    if (!isTyping) {
      setIsTyping(true);
    }

    const plainText = addWhiteSpaces(text);
    const value = plainText.replace(/\n/g, '');

    setEditInfo({
      text: value,
      htmlContent,
      isInProgress: true,
    });
  };

  // Extracts text from the editable element and adds the edited transcript to the pending edits
  const handleSave = async (plainText: string, htmlContent: string) => {
    const paragraphUpdate = {
      paragraph_id: paragraphsData._id,
      paragraph_start: timestamp_start,
      paragraph_end: timestamp_end,
      paragraph_text: plainText,
      isInProgress: false,
      htmlContent,
    };

    setIsTyping(false);
    setIsEditing(false);

    if (latestPendingEdit?.paragraph_text !== plainText) {
      addPendingEdit(paragraphsData._id, paragraphUpdate);
    }
  };

  // Renders the transcript in different states
  const renderTranscript = () => {
    if (isEditing && isTranscriptEditing) {
      const htmlContent =
        latestPendingEdit?.htmlContent ||
        editInfo.htmlContent ||
        generateHighlightedHtml() ||
        '';

      return (
        <EditableContent
          id={`editable-transcript-${paragraphsData._id}`}
          content={htmlContent}
          onChange={handleOnInputChange}
          onBlur={handleSave}
          resetIndex={virtualizedIndex}
        />
      );
    }

    if (active === timestamp_start) {
      return (
        <VideoHighlightedTranscript
          getWordsArray={getWordsArray}
          timestamp_end={timestamp_end}
          timestamp_start={timestamp_start}
          isMissingTranscript={paragraphsData.is_missing_transcript || false}
        />
      );
    }

    if (latestPendingEdit) {
      return (
        <div
          className="w-full"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: latestPendingEdit.htmlContent }}
        />
      );
    }

    if (searchQuery) {
      return (
        <div>
          {renderHighlightedTextForParagraphs(paragraphsData, segmentIndex)}
        </div>
      );
    }

    return (
      <div
        id={`draggable-transcript-item-${paragraphsData._id}`}
        className="flex w-full flex-row flex-wrap"
      >
        {getGroupTranscription}
      </div>
    );
  };

  useEffect(() => {
    if (transcriptByParagraphs?.length) {
      scanParagraphsForHighlights(transcriptByParagraphs, searchQuery);
    }
  }, [transcriptByParagraphs, searchQuery, isMatchCase]);

  useEffect(() => {
    if (isEditing) {
      const text = getWordsArray
        ?.map((item) => item?.word || item?.timestamp_text)
        .join(' ');

      setEditInfo((prev) => ({
        ...prev,
        text: text || '',
        htmlContent: generateHighlightedHtml() || '',
      }));
    }
  }, [isEditing, getWordsArray]);

  // Handles the setting of the edit info when the latest pending edit changes
  useEffect(() => {
    if (latestPendingEdit) {
      const text = latestPendingEdit.paragraph_text;
      const { htmlContent } = latestPendingEdit;

      setEditInfo({
        text,
        htmlContent: htmlContent || generateHighlightedHtml(),
        isInProgress: latestPendingEdit.isInProgress,
      });

      if (latestPendingEdit.isInProgress) {
        setIsTyping(true);
        setIsEditing(true);
      }
    } else {
      const words = getWordsArray
        ?.map((word) => word.word || word.timestamp_text)
        .join(' ');

      setEditInfo({
        text: words || '',
        htmlContent: generateHighlightedHtml() || '',
        isInProgress: false,
      });
    }
  }, [paragraphsData._id, latestPendingEdit]);

  // This useEffect handles the focus and cursor placement when editing a transcript paragraph
  useEffect(() => {
    if (isEditing) {
      const editableElement = document.querySelector(
        `#editable-transcript-${paragraphsData._id}`,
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
        'flex min-w-0 items-start bg-blue-500/0 px-10 pb-4 pt-4',
        selectedLanguageValue && 'w-[100%]',
        makewithsalinaroute && 'px-0 pt-0',
        (latestPendingEdit?.htmlContent === '' || timestamp_text === '') &&
          !paragraphsData.is_missing_transcript &&
          !latestPendingEdit &&
          'hidden',
      )}
    >
      <div className="w-full bg-red-500/0">
        <div>
          {paragraphsData.is_missing_transcript &&
            paragraphsData.reprocess_status === 'processing' && (
              <LazyLoader
                parentClassName="h-min bg-transparent"
                loaderDivClassName="px-0"
              />
            )}

          {paragraphsData.change_language_status === 'processing' && (
            <LazyLoader
              parentClassName="h-min bg-transparent"
              loaderDivClassName="px-0"
            />
          )}

          <p
            id={`single-paragraph-container-${paragraphsData._id}`}
            className={cn(
              'relative isolate w-full min-w-0 break-words bg-blue-500/0 text-[0.938rem] font-normal leading-[1.75rem] text-text-paragraph selection:bg-[#B4D7FE]',
              active === timestamp_start &&
                (!selectedHighlightOption ||
                  selectedHighlightOption === 'off') &&
                'font-semibold',
              paragraphsData.change_language_status === 'processing' &&
                'hidden',
              theme !== 'light' && 'selection:text-[#333333]',
            )}
            onClick={() => {
              if (isEditing) return;

              if (isTranscriptEditing) {
                setIsEditing(true);
              }

              if (!isSavingEdits && videoJSPlayerRef) {
                videoJSPlayerRef.pause();
              }
            }}
          >
            {!(
              latestPendingEdit?.htmlContent === '' || timestamp_text === ''
            ) && renderTranscript()}
          </p>

          <div className="flex items-center justify-between">
            <div className="mt-4 flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Button
                  id="play-control-transcript-button"
                  icon={
                    isSegmentPlaying ? (
                      <Icon.PauseIcon
                        className={cn(
                          'w-4 cursor-pointer text-black',
                          theme !== 'light' && 'text-[#C4C4C4]',
                        )}
                      />
                    ) : (
                      <Icon.PlayIcon
                        className={cn(
                          'w-4 cursor-pointer text-black',
                          theme !== 'light' && 'text-[#C4C4C4]',
                        )}
                      />
                    )
                  }
                  variant="ghost"
                  className="h-fit w-fit p-0 !text-[14px] hover:bg-transparent"
                  onClick={() => {
                    if (isSegmentPlaying) {
                      setIsSegmentPlaying(false);
                      videoControls({
                        play: false,
                      });
                      return;
                    }

                    jumpTime({
                      time: timestampToSeconds(timestamp_start),
                    });

                    setTimeout(() => {
                      setIsSegmentPlaying(true);
                      videoControls({
                        play: true,
                      });
                    }, 50);
                  }}
                />

                <p
                  id={`${paragraphsData._id}-timestamp-start`}
                  className={cn(
                    'hidden text-[0.75rem] text-black',
                    theme !== 'light' && 'text-[#C4C4C4]',
                  )}
                >
                  {latestPendingEdit?.paragraph_start || timestamp_start}
                </p>
                <p
                  id={`${paragraphsData._id}-timestamp-end`}
                  className={cn(
                    'text-[0.75rem] text-black',
                    theme !== 'light' && 'text-[#C4C4C4]',
                  )}
                >
                  {latestPendingEdit?.paragraph_end || timestamp_end}
                </p>
              </div>

              {paragraphsData.is_missing_transcript && (
                <MissingTranscriptButton
                  paragraphData={paragraphsData}
                  missing_transcript_duration={
                    paragraphsData.missing_transcript_duration || 0
                  }
                />
              )}
            </div>

            <div>
              <p
                id={`${paragraphsData._id}-timestamp-start`}
                className="sr-only"
              >
                {latestPendingEdit?.paragraph_start || timestamp_start}
              </p>
            </div>

            <div
              className={cn(
                'mt-4 flex items-center gap-2',
                isMissingAndNotSynced && 'hidden',
              )}
            >
              <p className="text-xxs text-placeholder-main">
                {
                  timestamp_text?.split(' ').filter((item) => item !== '')
                    .length
                }
                wc
              </p>
              <div
                className={cn(
                  'flex items-center gap-1 text-xxs text-placeholder-main',
                  isTranscriptEditing && 'hidden',
                )}
              >
                {renderSyncingStatus(paragraphsData.syncing_status)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoSingleTranscript);
