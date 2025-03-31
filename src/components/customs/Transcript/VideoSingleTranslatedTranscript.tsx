/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
// import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
// import { useTheme } from '@/components/ui/theme-provider';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { TranscriptByParagraphs } from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores';
import { TranscriptData } from '@/zustand/stores/translateStore';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// type TranscriptionData = {
//   proofread: boolean;
//   segment_idx: number;
//   // timestamp_cpl: number;
//   // timestamp_cpm: number;
//   // timestamp_cps: number;
//   // timestamp_end: string;
//   timestamp_start: string;
//   timestamp_text: string;
//   transcription_segment: number;
//   segments: ISegments[];
// };

interface SingleTranscriptTranslatedProps {
  data: TranscriptData;
  translatedData: TranscriptData[];
  originalTranscriptData: TranscriptByParagraphs;
}

/**
 * Render a single translated transcript segment.
 * @param {SingleTranscriptTranslatedProps} data - The data for the transcript segment.
 */
const VideoSingleTranslatedTranscript = ({
  data,
  translatedData,
  originalTranscriptData,
}: SingleTranscriptTranslatedProps) => {
  const {
    timestamp_text,
    timestamp_start,
    // paragraph_idx,
    // words: wordsArray,
    index_item,
  } = data;
  const { pathname } = useLocation();
  const makewithsalinaroute = pathname.includes('makewithsalina');
  const isInChapter = pathname.includes('chapter');
  // const { theme } = useTheme();

  // const {
  //   translationTargetLanguage,
  //   isWordCountMatch,
  //   showTranslatedData,
  //   setShowTranslatedData,
  //   setIsReprocessingChunk,
  // } = useTranslatedStore([
  //   'translationTargetLanguage',
  //   'isWordCountMatch',
  //   'showTranslatedData',
  //   'setShowTranslatedData',
  //   'isReprocessingChunk',
  //   'setIsReprocessingChunk',
  // ]);

  const { isTranslationsEditing } = transcribeStore(['isTranslationsEditing']);

  // const { createTranslateForWordMatchCount } = useTranslate();

  const {
    scanTextForHighlights,
    // renderHighlightedText,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('translated');

  const { handleMoveTime } = useMoveTime();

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

  const handleReprocess = async () => {
    console.log({ originalTranscriptData });

    // const clonedShowTranslatedParagraphs = [...showTranslatedData];

    // console.log({ clonedShowTranslatedParagraphs, index_item });

    // const updatedData = clonedShowTranslatedParagraphs.map((item, idx) => {
    //   return { ...item, is_reprocess: false };
    // });

    // const updatedData = clonedShowTranslatedParagraphs.map((item, idx) => {
    //   if (idx === index_item) {
    //     return { ...item, is_reprocess: false }; // should be true
    //   }
    //   return item;
    // });

    // setShowTranslatedData(updatedData);

    // const IdsTobeReprocessed = updatedData[index_item]

    // console.log({ IdsTobeReprocessed });

    // console.log(originalTranscriptData.segments);

    // const response = await createTranslateForWordMatchCount({
    //   language: translationTargetLanguage,
    //   isWordCountMatchPayload: isWordCountMatch,
    //   toReprocessData: originalTranscriptData.segments,
    //   transcriptSegemtIdx: segment_idx,
    //   reprocess: true,
    // });

    // if (response === 'error') {
    //   const updateDataWhenError = updatedData.map((item) => {
    //     if (item.segment_idx === segment_idx) {
    //       return { ...item, is_reprocess: false };
    //     }
    //     return item;
    //   });

    //   setShowTranslatedData(updateDataWhenError);
    //   setIsReprocessingChunk(false);
    // }
  };

  useEffect(() => {
    if (translatedData?.length) {
      scanTextForHighlights(translatedData, searchQuery, 'segment_idx');
    }
  }, [translatedData, searchQuery, isMatchCase]);

  return (
    <div
      className={cn(
        'pt-4 px-5 pb-3 bg-background-translated min-w-0 flex flex-col',
        makewithsalinaroute && 'bg-input-and-foreground-main',
        index_item === 0 &&
          isTranslationsEditing &&
          'border-t border-icon-main rounded-t-md',
        index_item === translatedData.length - 1 &&
          isTranslationsEditing &&
          'border-b border-icon-main rounded-md',
        isTranslationsEditing &&
          'border-x border-icon-main bg-background-translated z-[101] transcript-container-editable',
      )}
    >
      <div
        className={cn(
          'flex items-start gap-1 ',
          makewithsalinaroute && 'bg-input-and-foreground-main px-0 pt-0 pb-6',
          isInChapter && 'bg-input-and-foreground-main pt-6',
        )}
      >
        <p
          className="text-[0.938rem] leading-[1.75rem] w-full break-words bg-red-500/0 cursor-pointer text-text-paragraph"
          onClick={() => {
            handleMoveTime({ time: timestampToSeconds(timestamp_start) });
          }}
        >
          {/* {searchQuery
            ? renderHighlightedText(decodedString, data.paragraph_idx)
            : decodedString} */}
          {timestamp_text}
        </p>
      </div>

      <div className={cn('flex justify-end items-center mt-auto', '   ')}>
        <Button
          className="hover:bg-transparent hover:text-text-paragraph text-text-paragraph"
          size="icon"
          variant="ghost"
          icon={<Icon.Reload className="w-4" />}
          onClick={handleReprocess}
        />
        <p
          className={cn(
            'text-[10px] text-[#64748b]',
            // theme !== 'light' && 'text-[#C4C4C4]',
          )}
        >
          {timestamp_text.split(' ').filter((item) => item !== '').length}wc
        </p>
      </div>
    </div>
  );
};

export default VideoSingleTranslatedTranscript;
