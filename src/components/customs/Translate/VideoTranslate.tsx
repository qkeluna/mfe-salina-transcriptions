/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable no-promise-executor-return */
/* eslint-disable @typescript-eslint/naming-convention */
import { memo, useEffect, useMemo, useState } from 'react';
// import { useMutation } from 'react-query';
// import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
// import { useToast } from '@/components/ui/use-toast';
// import { useVideo } from '@/hooks/useVideo';
// import { toastLang } from '@/lib/lang/toastLang';
// import { errorLang } from '@/lib/lang/errorLang';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { MAXIMUM_CHARACTERS_CLOSECAPTION } from '@/lib/constants';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import ContentEditable from 'react-contenteditable';
import { useSearchParams } from 'react-router-dom';
// import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
// import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import { ISegments } from '@/zustand/stores/videoStore';
import CaptionSmallPills from '../CloseCaption/CaptionSmallPills';

interface SingleTranscriptProps {
  data: TranslatedCloseCaption;
  active?: boolean;
  translatedData?: any[];
  makewithsalinaroute?: boolean;
}

const VideoSingleTranslate = ({
  data,
  active,
  translatedData,
  makewithsalinaroute,
}: SingleTranscriptProps) => {
  // const { toast } = useToast();

  // console.log({ parsedCloseCaption, data });

  // const { updateTranslateTimestamp } = useUpdateTimestamp();

  const {
    // segment_idx,
    timestamp_end,
    timestamp_start,
    timestamp_text,
    words: wordsArray,
  } = data;

  // const decodedTranslatedText = textAreaValue(timestamp_text || '');

  const { selectedCCToShow } = transcribeStore([
    'selectedCCToShow',
    // 'closeCaptionDetails',
  ]);

  // const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const { updateTranslation } = syncTranscript();

  const { parsedCloseCaption, setParsedCloseCaption } = useTranslatedStore([
    'parsedCloseCaption',
    'setParsedCloseCaption',
  ]);

  const {
    scanTextForHighlights,
    renderHighlightedText,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch('translated');

  const translationLanguage = searchParams.get('translationLanguage');

  // const { isUpdatingTimestamp } = useTranslate();

  const [isEditing, setIsEditing] = useState(false);

  const [editInfo, setEditInfo] = useState({
    text: timestamp_text || '',
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  });

  const handleOnInputChange = (e: any) => {
    // const value = e.currentTarget.textContent!;
    const value = e.currentTarget.innerText.replace(/\n/g, '');

    if (value.length > MAXIMUM_CHARACTERS_CLOSECAPTION) {
      setEditInfo((prev) => ({
        ...prev,
        text: value.substr(0, MAXIMUM_CHARACTERS_CLOSECAPTION),
      }));

      return;
    }

    if (!value.length) {
      setEditInfo((prev) => ({
        ...prev,
        text: ' ',
      }));

      return;
    }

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
  };

  const updateTimestampText = (
    { updatedText }: { updatedText: string },
    // translations: IProgressiveTranslation[],
    // outerIndex: number,
    // segmentIdentifier: number,
    // newText: string,
  ) => {
    const translatedSegments = parsedCloseCaption;

    const segmentToUpdate = translatedSegments.find(
      (segment) => segment._id === data._id,
    );

    const updatedSegment = {
      ...segmentToUpdate,
      timestamp_text: updatedText,
    };

    const updatedTranslatedSegments = translatedSegments.map((segment) =>
      segment._id === data._id ? updatedSegment : segment,
    );

    // const updatedParsedCloseCaption = parsedCloseCaption.map((item) => ({
    //   ...item,
    //   segments: updatedTranslatedSegments,
    // }));

    setParsedCloseCaption(updatedTranslatedSegments as ISegments[]);

    updateTranslation({
      process_id: processId!,
      language_code: translationLanguage!,
      gpt_translated_timestamps: [updatedSegment],
    });
  };

  const handleSubmit = async () => {
    const trimmedEditedValue = editInfo.text.trim();

    if (
      trimmedEditedValue === '' ||
      timestamp_text?.trim() === trimmedEditedValue
    ) {
      setEditInfo((prev) => ({
        ...prev,
        text: timestamp_text || '',
      }));
      setIsEditing(false);
      return;
    }

    updateTimestampText({ updatedText: trimmedEditedValue });

    setEditInfo((prev) => ({
      ...prev,
      text: trimmedEditedValue,
    }));

    setIsEditing(false);
  };

  const handleKeyEvent = async (
    event: React.KeyboardEvent<HTMLParagraphElement>,
  ) => {
    if (event.key === 'Enter') {
      handleSubmit();
    }
  };

  // useEffect(() => {
  //   const decodedTranslatedTexts = textAreaValue(timestamp_text);

  //   setEditInfo((prev) => ({
  //     ...prev,
  //     text: decodedTranslatedTexts,
  //   }));
  // }, [timestamp_text]);

  const renderWords = useMemo(() => {
    if (wordsArray && wordsArray.length > 0) {
      return wordsArray.map((textData: any) => {
        return (
          <p
            className={cn(
              'inline-flex items-center justify-center',
              // confidenceColor(textData?.confidence || 100, theme),
              // selectedHighlightOption === 'option3' &&
              //   timestampToSeconds(activeWordKey?.timestamp_start || '') >=
              //     timestampToSeconds(textData.timestamp_start) &&
              //   'text-white bg-[#E05044]',
            )}
            onClick={() => {
              // jumpTime({
              //   time: timestampToSeconds(textData?.timestamp_start),
              // });

              // videoControls({
              //   play: false,
              // });
            }}
          >
            <p
              className={cn(
                'inline-flex rounded-[4px] z-10 relative break-words ml-1 h-[1.2rem] justify-center items-center cursor-pointer hover:bg-accent-main hover:text-white', // TODO: remove hover when editing
                // selectedHighlightOption === 'option1' &&
                //   timestampToSeconds(textData.timestamp_start) >=
                //     timestampToSeconds(activeWordKey?.timestamp_start || '') &&
                //   timestampToSeconds(textData.timestamp_end) <=
                //     timestampToSeconds(activeWordKey?.timestamp_end || '') &&
                //   'text-white bg-[#E05044]',
              )}
            >
              {textData.timestamp_text}
            </p>
          </p>
        );
      });
    }

    return <span className="text-xs opacity-40">[add caption here]</span>;
  }, []);

  const renderContent = () => {
    if (isEditing) {
      return (
        <ContentEditable
          id="editable-closeCaption-translated"
          className="captionedit outline-none"
          html={editInfo.text}
          onChange={handleOnInputChange}
        />
      );
    }

    if (searchQuery) {
      return renderHighlightedText(editInfo?.text || timestamp_text || '', 1);
    }

    // return (
    //   editInfo.text || (
    //     <span className="text-xs opacity-40">[add caption here]</span>
    //   )
    // );

    return renderWords
  };

  useEffect(() => {
    if (isEditing) {
      const editableElement = document.querySelector(
        '#editable-closeCaption-translated',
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
    if (translatedData?.length) {
      scanTextForHighlights(translatedData, searchQuery, 'segment_idx');
    }
  }, [translatedData, searchQuery, isMatchCase]);

  // const active: any = useMemo(() => {
  //   const item = closeCaptionDetails?.find(
  //     ({
  //       timestamp_end: timestamp_end_cc,
  //       timestamp_start: timestamp_start_cc,
  //     }: any) =>
  //       isInBetweenCurrent(
  //         timestamp_start_cc,
  //         timestamp_end_cc,
  //         videoCurrentTime,
  //       ),
  //   );

  //   return item;
  // }, [videoCurrentTime, closeCaptionDetails]);

  return (
    <div
      className={cn(
        'flex items-start py-[8px] px-5 h-full w-full min-w-0 pt-3 bg-background-translated',
        makewithsalinaroute && 'bg-input-and-foreground-main',
      )}
      key={data._id}
    >
      <div className="h-full items-start gap-2 w-full bg-green-500/0">
        <div className="w-full h-full bg-red-500/0">
          <div className="h-[2.75rem] invisible" />
          <div className="bg-blue-500/0 w-full h-full flex flex-col min-w-0">
            <div className="w-full flex gap-2 items-center">
              <p
                className={cn(
                  'font-normal text-[0.938rem] leading-[1.75rem] text-left break-words p-1 outline-none bg-red-500/0 w-full cursor-pointer text-text-paragraph',
                  active &&
                    selectedCCToShow === 'translated' &&
                    'font-semibold',
                  isEditing && 'outline-0 outline-black',
                )}
                onClick={() => {
                  setIsEditing(true);
                  setEditInfo((prev) => ({
                    ...prev,
                    text: timestamp_text || ' ',
                  }));
                }}
                onBlur={handleSubmit}
                onKeyDown={handleKeyEvent}
              >
                {renderContent()}
                {/* {!isEditing &&
                  (editInfo.text || (
                    <span className="text-xs opacity-40">
                      [add caption here]
                    </span>
                  ))}

                {isEditing && (
                  <ContentEditable
                    id="editable-closeCaption-translated"
                    className="captionedit outline-none"
                    html={editInfo.text}
                    onChange={handleOnInputChange}
                  />
                )} */}
                {/* {decodedString} */}
              </p>
              {/* {(isUpdatingTimestamp ||
                (onDemandTranslation.inProgress &&
                  onDemandTranslation.id === _id)) && (
                <AnimatedLoader color="#27286d" />
              )} */}
            </div>

            <div className="mt-auto">
              {/* {translationTargetLanguage.label ? ( */}
              <CaptionSmallPills
                cpl={editInfo.cpl}
                wpm={editInfo.wpm}
                wps={editInfo.wps}
              />
              {/* ) : null} */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(VideoSingleTranslate);
