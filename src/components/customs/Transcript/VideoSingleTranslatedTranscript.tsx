/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
// import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
// import { useTheme } from '@/components/ui/theme-provider';
import { useTheme } from '@/components/ui/theme-provider';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import useTranslate from '@/hooks/useTranslate';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { TranscriptByParagraphs } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import {
  TranslatedData,
  useTranslatedStore,
} from '@/zustand/stores/translateStore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { IoCloudDoneOutline } from 'react-icons/io5';
import { useLocation } from 'react-router-dom';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';
import TranslatedWordRender from '../Translate/TranslatedWord';

interface SingleTranscriptTranslatedProps {
  data: TranslatedData;
  translatedData: TranslatedData[];
  originalTranscriptData: TranscriptByParagraphs;
  setIsTyping: (isTyping: boolean) => void;
  isTyping: boolean;
  virtualizedIndex: number;
}

/**
 * Render a single translated transcript segment.
 * @param {SingleTranscriptTranslatedProps} data - The data for the transcript segment.
 */
const VideoSingleTranslatedTranscript = ({
  data,
  translatedData,
  originalTranscriptData,
  setIsTyping,
  isTyping,
  virtualizedIndex,
}: SingleTranscriptTranslatedProps) => {
  const {
    timestamp_text,
    timestamp_start,
    timestamp_end,
    // paragraph_idx,
    // words: wordsArray,
    index_item,
    transcription_segment,
  } = data;
  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');
  const { theme } = useTheme();

  const words = useMemo(() => {
    // return segments.flatMap((segment) => segment.words ?? []) || [];
    return data.words ?? [];
  }, [data.words]);

  const {
    translationTargetLanguage,
    isWordCountMatch,
    showTranslatedData,
    setShowTranslatedData,
    setIsReprocessingChunk,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isWordCountMatch',
    'showTranslatedData',
    'setShowTranslatedData',
    'isReprocessingChunk',
    'setIsReprocessingChunk',
  ]);

  const { isTranslationsEditing, addPendingEdit, pendingEdits } =
    transcribeStore([
      'isTranslationsEditing',
      'addPendingEdit',
      'pendingEdits',
    ]);

  const { createTranslateForWordMatchCount } = useTranslate();

  const {
    scanTextForHighlights,
    renderHighlightedText,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('translated');

  const { handleMoveTime } = useMoveTime();

  const [isEditing, setIsEditing] = useState(false);
  const [editInfo, setEditInfo] = useState({
    text: timestamp_text,
    htmlContent: '',
    isInProgress: false,
  });

  const latestPendingEdit = useMemo(() => {
    const paragraphPendingEdits = pendingEdits[data._id];
    return paragraphPendingEdits?.at(-1);
  }, [pendingEdits, data._id]);

  // const encodedString = timestamp_text.trim();

  // const decodedString = textAreaValue(encodedString);

  // const renderWords = useMemo(() => {
  //   if (wordsArray && wordsArray.length > 0) {
  //     return wordsArray.map((textData: any) => {
  //       return (
  //         <p
  //           className={cn(
  //             'inline-flex items-center justify-center',
  //             // confidenceColor(textData?.confidence || 100, theme),
  //             // selectedHighlightOption === 'option3' &&
  //             //   timestampToSeconds(activeWordKey?.timestamp_start || '') >=
  //             //     timestampToSeconds(textData.timestamp_start) &&
  //             //   'text-white bg-[#E05044]',
  //           )}
  //           onClick={() => {
  //             // jumpTime({
  //             //   time: timestampToSeconds(textData?.timestamp_start),
  //             // });
  //             // videoControls({
  //             //   play: false,
  //             // });
  //           }}
  //         >
  //           <p
  //             className={cn(
  //               'inline-flex rounded-[4px] z-10 relative break-words ml-1 h-[1.2rem] justify-center items-center cursor-pointer hover:bg-accent-main hover:text-white', // TODO: remove hover when editing
  //               // selectedHighlightOption === 'option1' &&
  //               //   timestampToSeconds(textData.timestamp_start) >=
  //               //     timestampToSeconds(activeWordKey?.timestamp_start || '') &&
  //               //   timestampToSeconds(textData.timestamp_end) <=
  //               //     timestampToSeconds(activeWordKey?.timestamp_end || '') &&
  //               //   'text-white bg-[#E05044]',
  //             )}
  //           >
  //             {textData.timestamp_text}
  //           </p>
  //         </p>
  //       );
  //     });
  //   }

  //   return <span className="text-xs opacity-40">[add caption here]</span>;
  // }, []);

  const handleOnInputChange = (text: string, htmlContent: string) => {
    if (!isTyping) {
      setIsTyping(true);
    }

    setEditInfo({
      text,
      htmlContent,
      isInProgress: true,
    });
  };

  const handleSave = async (plainText: string, htmlContent: string) => {
    const paragraphUpdate = {
      paragraph_id: data._id,
      paragraph_start: timestamp_start,
      paragraph_end: timestamp_end,
      paragraph_text: plainText,
      isInProgress: false,
      htmlContent,
    };

    setIsTyping(false);
    setIsEditing(false);

    if (
      latestPendingEdit?.paragraph_text !== plainText &&
      paragraphUpdate.paragraph_text.trim() !== ''
    ) {
      addPendingEdit(data._id, paragraphUpdate);
    }
  };

  const renderTranscript = useCallback(() => {
    if (isEditing && isTranslationsEditing) {
      const textContent =
        latestPendingEdit?.paragraph_text || editInfo.text || timestamp_text;

      return (
        <EditableContent
          id={`editable-translated-transcript-${data._id}`}
          content={textContent}
          onChange={handleOnInputChange}
          onBlur={handleSave}
          resetIndex={virtualizedIndex}
        />
      );
    }

    if (latestPendingEdit && !isEditing) {
      return latestPendingEdit.paragraph_text;
    }

    if (words.length !== 0) {
      return (
        <TranslatedWordRender
          words={words}
          isTranscriptEditing={false}
          isTranslationsEditing={isTranslationsEditing}
        />
      );
    }

    if (data.timestamp_text === '') {
      return (
        <span className="cursor-default text-xs opacity-40">
          [add translated transcript here]
        </span>
      );
    }

    return timestamp_text;
  }, [
    isEditing,
    isTranslationsEditing,
    latestPendingEdit,
    editInfo.text,
    timestamp_text,
    data._id,
    words,
  ]);

  const handleReprocess = async () => {
    // console.log({ originalTranscriptData });

    const clonedShowTranslatedParagraphs = showTranslatedData;

    // console.log({ clonedShowTranslatedParagraphs, index_item });

    const updatedData = clonedShowTranslatedParagraphs.map((item, idx) => {
      if (idx === index_item) {
        return { ...item, is_reprocess: true }; // should be true
      }
      return item;
    });

    setShowTranslatedData(updatedData);

    // const IdsTobeReprocessed = updatedData[index_item]

    // console.log({ IdsTobeReprocessed });

    // console.log(originalTranscriptData.segments);

    const response = await createTranslateForWordMatchCount({
      language: translationTargetLanguage,
      isWordCountMatchPayload: isWordCountMatch,
      // toReprocessData: originalTranscriptData.segments,
      // transcriptSegemtIdx: segment_idx,
      paragraph_id: originalTranscriptData._id,
      reprocess: true,
    });

    if (response === 'error') {
      setShowTranslatedData(clonedShowTranslatedParagraphs);
      //   const updateDataWhenError = updatedData.map((item) => {
      //     if (item.segment_idx === segment_idx) {
      //       return { ...item, is_reprocess: false };
      //     }
      //     return item;
      //   });

      //   setShowTranslatedData(updateDataWhenError);
      setIsReprocessingChunk(false);
    }
  };

  useEffect(() => {
    if (latestPendingEdit) {
      const text = latestPendingEdit.paragraph_text;

      setEditInfo({
        text,
        htmlContent: latestPendingEdit.htmlContent,
        isInProgress: latestPendingEdit.isInProgress,
      });

      if (latestPendingEdit.isInProgress) {
        setIsEditing(true);
        setIsTyping(true);
      }
    } else {
      setEditInfo({
        text: timestamp_text || ' ',
        htmlContent: '',
        isInProgress: false,
      });
    }
  }, [data._id, latestPendingEdit]);

  useEffect(() => {
    if (translatedData?.length) {
      scanTextForHighlights(translatedData, searchQuery, 'segment_idx');
    }
  }, [translatedData, searchQuery, isMatchCase]);

  // Handles the focus and cursor placement when editing a translated transcript paragraph
  useEffect(() => {
    if (isEditing && !data._id.includes('.')) {
      const editableElement = document.querySelector(
        `#editable-translated-transcript-${data._id}`,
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
      id={`single-translated-paragraph-container-${data._id}`}
      className={cn(
        'relative flex min-w-0 flex-col bg-background-translated px-5 pb-3 pt-4 italic',
        makewithsalinaroute && 'bg-input-and-foreground-main',
        virtualizedIndex === 0 &&
          isTranslationsEditing &&
          `border-t ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-t-md`,
        virtualizedIndex === translatedData.length - 1 &&
          isTranslationsEditing &&
          `border-b ${isTyping ? 'border-accent-main' : 'border-icon-main'} rounded-b-md`,
        isTranslationsEditing &&
          `border-x ${isTyping ? 'border-accent-main' : 'border-icon-main'} transcript-container-editable z-[101] bg-background-translated`,
      )}
    >
      <div
        className={cn(
          'flex items-start gap-1',
          makewithsalinaroute && 'bg-input-and-foreground-main px-0 pb-6 pt-0',
          isInChapter && 'bg-input-and-foreground-main pt-6',
        )}
      >
        <p
          className={cn(
            'w-full cursor-pointer break-words bg-red-500/0 !text-transcript text-text-paragraph selection:bg-[#B4D7FE]',
            isTranslationsEditing && 'cursor-text',
            theme !== 'light' && 'selection:text-[#333333]',
          )}
          onClick={() => {
            if (isEditing) return;

            if (isTranslationsEditing) {
              setIsEditing(true);
            } else {
              handleMoveTime({ time: timestampToSeconds(timestamp_start) });
            }
          }}
        >
          {searchQuery
            ? renderHighlightedText(
                timestamp_text,
                Number(index_item || transcription_segment),
              )
            : renderTranscript()}
        </p>
      </div>

      {/* {words.length !== 0 && <TranslatedWordRender words={words} />} */}

      <div className="flex items-center justify-between">
        <div
          className={cn(
            'flex items-center gap-1 text-[10px] text-[#64748b]',
            isTranslationsEditing && 'invisible',
          )}
        >
          {data.syncing_status === 'synced' && (
            <>
              <IoCloudDoneOutline className="h-4 w-4 text-salina-green-500" />
              <p className="text-xxs text-salina-green-500">Saved to cloud</p>
            </>
          )}
          {data.syncing_status === 'pending' && (
            <p className="animate-pulse text-xxs">Saving...</p>
          )}
        </div>
        <div className="mt-auto flex items-center justify-end">
          <Button
            className="text-[#64748b] hover:bg-transparent hover:text-[#64748b]"
            size="icon"
            variant="ghost"
            icon={<Icon.Reload className="w-4" />}
            onClick={handleReprocess}
          />
          <p className="text-[10px] text-[#64748b]">
            {timestamp_text.split(' ').filter((item) => item !== '').length}wc
          </p>
        </div>
      </div>
    </div>
  );
};

export default VideoSingleTranslatedTranscript;
