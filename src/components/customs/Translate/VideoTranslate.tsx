/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable no-promise-executor-return */
/* eslint-disable @typescript-eslint/naming-convention */
import { memo, useEffect, useState } from 'react';
// import { useMutation } from 'react-query';
// import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
// import { useToast } from '@/components/ui/use-toast';
// import { useVideo } from '@/hooks/useVideo';
// import { toastLang } from '@/lib/lang/toastLang';
// import { errorLang } from '@/lib/lang/errorLang';
import { MAXIMUM_CHARACTERS_CLOSECAPTION } from '@/lib/constants';
import {
  calculateCpl,
  calculateCpm,
  calculateCps,
  calculateWpm,
  calculateWps,
  // extractServerErrorMessage,
  textAreaValue,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { IProgressiveTranslation } from '@/zustand/stores/videoStore';
import ContentEditable from 'react-contenteditable';
import { useSearchParams } from 'react-router-dom';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
// import { isInBetweenCurrent } from '@/lib/helpers/boolHelpers';
// import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import CaptionSmallPills from '../CloseCaption/CaptionSmallPills';

interface SingleTranscriptProps {
  data: ITranslatedCloseCaption;
  active?: boolean;
  parsedCloseCaption?: IProgressiveTranslation[];
  setParsedCloseCaption?: React.Dispatch<
    React.SetStateAction<IProgressiveTranslation[]>
  >;
}

const VideoSingleTranslate = ({
  data,
  active,
  parsedCloseCaption,
  setParsedCloseCaption,
}: SingleTranscriptProps) => {
  // const { toast } = useToast();

  // console.log({ parsedCloseCaption, data });

  // const { updateTranslateTimestamp } = useUpdateTimestamp();

  const {
    // segment_idx,
    timestamp_end,
    timestamp_start,
    timestamp_text,
    timestamp_cpl,
    timestamp_wpm,
    timestamp_wps,
  } = data;

  const decodedTranslatedText = textAreaValue(timestamp_text);

  const { selectedCCToShow } = transcribeStore([
    'selectedCCToShow',
    // 'closeCaptionDetails',
  ]);

  // const { videoCurrentTime } = videoPlayerStore(['videoCurrentTime']);

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const { updateTranslation } = syncTranscript();

  const { selectedPlatform, selectedLanguageValue } = useTranslatedStore([
    'selectedPlatform',
    'selectedLanguageValue',
  ]);
  const translationLanguage =
    searchParams.get('translationLanguage') || selectedLanguageValue;

  // const { isUpdatingTimestamp } = useTranslate();

  const [isEditing, setIsEditing] = useState(false);

  const [editInfo, setEditInfo] = useState({
    text: decodedTranslatedText,
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  });

  // const [searchParams] = useSearchParams();
  // const processId = searchParams.get('processId');

  // const {
  //   mutateAsync: mutateUpdateTimestamp,
  //   isLoading: isUpdateTimestampLoading,
  // } = useMutation(updateTranslateTimestamp);

  // const { getVideoDetails } = useVideo();

  // const transcribedLanguageCode = allLanguage.filter(
  //   (item) => item.label === videoDetails?.transcribe_language,
  // );

  // const handleUpdateTimestamp = async (payload: IUpdateTimestamp) => {
  //   const trimmedEditedValue = editInfo.text.trim();

  //   if (trimmedEditedValue === decodedTranslatedText) {
  //     setIsEditing(false);
  //     return;
  //   }

  //   mutateUpdateTimestamp(
  //     {
  //       ...payload,
  //       process_id: processId as string,
  //       translated_by: selectedPlatform as 'google' | 'sieve' | 'gpt',
  //       target_translation_iso_code: translationTargetLanguage.value,
  //     },
  //     {
  //       onSuccess: async () => {
  //         // const language = {
  //         //   label: selectedLanguageLabel || '',
  //         //   value: selectedLanguageValue || '',
  //         // };

  //         try {
  //           const response = await getTranslations(
  //             selectedPlatform,
  //             translationTargetLanguage,
  //           );

  //           setShowTranslatedCloseCaption(response?.[0].translated_timestamps);
  //         } catch (error) {
  //           const { message } = extractServerErrorMessage(error);
  //           toast({
  //             variant: 'destructive',
  //             title: 'Something went wrong!',
  //             description: message || 'Translations error',
  //           });
  //         }

  //         await getVideoDetails({ isChunking: true });
  //         setIsEditing(false);

  //         // updateStateTimestamp(payload.segment_idx, payload);
  //       },
  //       onError: (error: any) => {
  //         toast({
  //           variant: 'destructive',
  //           title: toastLang.error,
  //           description: error.response?.data.message || errorLang.tryAgain,
  //         });
  //       },
  //     },
  //   );
  // };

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

  const handleSubmit = async () => {
    if (editInfo.text.trim() === '') {
      setEditInfo((prev) => ({
        ...prev,
        text: decodedTranslatedText,
      }));
      setIsEditing(false);
      return;
    }

    const trimmedEditedValue = editInfo.text.trim();

    if (trimmedEditedValue === decodedTranslatedText) {
      setIsEditing(false);
      return;
    }

    const updateTimestampText = (
      translations: IProgressiveTranslation[],
      outerIndex: number,
      segmentIdentifier: number,
      newText: string,
    ) => {
      if (translations[outerIndex]) {
        const { segments } = translations[outerIndex];

        const segmentToUpdate = segments.find((segment) =>
          typeof segmentIdentifier === 'number'
            ? segment.segment_idx === segmentIdentifier
            : segment._id === segmentIdentifier,
        );

        const serviceIdentifiers: any = {
          sieve: 'sieve_translated_timestamps',
          gpt: 'gpt_translated_timestamps',
          google: 'google_translated_timestamps',
        };

        const updateTranslationPayload: any = {
          process_id: processId,
          language_code: translationLanguage,
        };

        updateTranslationPayload[serviceIdentifiers[selectedPlatform]] = [
          {
            ...segmentToUpdate,
            timestamp_text: newText,
          },
        ];

        updateTranslation(updateTranslationPayload);

        if (segmentToUpdate) {
          segmentToUpdate.timestamp_text = newText;

          if (parsedCloseCaption && setParsedCloseCaption) {
            setParsedCloseCaption((prevParsedCloseCaption) =>
              prevParsedCloseCaption.map((item, index) => {
                if (index === outerIndex) {
                  return {
                    ...item,
                    segments: item.segments.map((segment) => {
                      if (segment.segment_idx === segmentIdentifier) {
                        return {
                          ...segment,
                          timestamp_text: newText,
                        };
                      }
                      return segment;
                    }),
                  };
                }
                return item;
              }),
            );
          }
        }
      }
    };

    updateTimestampText(
      parsedCloseCaption!,
      data.transcription_segment!,
      data.segment_idx!,
      trimmedEditedValue,
    );

    setEditInfo((prev) => ({
      ...prev,
      text: trimmedEditedValue,
    }));

    setIsEditing(false);
  };
  // finally {
  //   setIsEditing(false);

  //   showTranslatedTranscript({
  //     target_translation_iso_code: translationLanguageFromParams!,
  //   });
  // }

  // await handleUpdateTimestamp({
  //   segment_idx,
  //   process_id: processId as string,
  //   timestamp_text: editInfo.text,
  //   timestamp_end,
  //   timestamp_start,
  //   origin_translation_iso_code:
  //     transcribedLanguageCode.length > 0
  //       ? transcribedLanguageCode[0].value
  //       : 'en',
  // });
  // };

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
      )}
      key={data._id}
    >
      <div className="h-full items-start gap-2 w-full bg-green-500/0">
        <div className="w-full h-full bg-red-500/0">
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
                }}
                onBlur={handleSubmit}
                onKeyDown={handleKeyEvent}
              >
                {!isEditing &&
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
                )}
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
                cpl={editInfo.cpl || timestamp_cpl}
                wpm={editInfo.wpm || timestamp_wpm}
                wps={editInfo.wps || timestamp_wps}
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
