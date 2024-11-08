/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable no-promise-executor-return */
/* eslint-disable @typescript-eslint/naming-convention */
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useState } from 'react';
// import { useMutation } from 'react-query';
// import { useUpdateTimestamp } from '@/dataServices/salina/updateTimestamp';
import { ITranslatedCloseCaption } from '@/lib/typings/ISalina';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useTranslateService } from '@/dataServices/salina/translateService';
import useTranslate from '@/hooks/useTranslate';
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

import { useChapterStatus } from '@/hooks/useChapterStatus';
import { useChapterStore } from '@/zustand/stores/chapterStore';

import { transcribeStore } from '@/zustand/stores/transcribeStore';
import ContentEditable from 'react-contenteditable';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import CaptionSmallPills from '../CloseCaption/CaptionSmallPills';

interface SingleTranscriptProps {
  data: ITranslatedCloseCaption;
  active: string;
}

const SingleTranslate = ({ data, active }: SingleTranscriptProps) => {
  // const { toast } = useToast();

  // const { updateTranslateTimestamp } = useUpdateTimestamp();
  const {
    _id,
    timestamp_end,
    timestamp_start,
    timestamp_text,
    timestamp_cpl,
    timestamp_wpm,
    timestamp_wps,
  } = data;

  const decodedTranslatedText = textAreaValue(timestamp_text);

  const { selectedCCToShow } = transcribeStore(['selectedCCToShow']);
  const { updateTranslatedSegment } = useTranslateService();

  const { translationTargetLanguage, onDemandTranslation } = useTranslatedStore(
    ['translationTargetLanguage', 'onDemandTranslation'],
  );

  const { isUpdatingTimestamp, showTranslatedTranscript } = useTranslate();

  const [isEditing, setIsEditing] = useState(false);

  const [editInfo, setEditInfo] = useState({
    text: decodedTranslatedText,
    wps: 0,
    wpm: 0,
    cps: 0,
    cpm: 0,
    cpl: 0,
  });

  const [searchParams] = useSearchParams();

  const processId = searchParams.get('processId');
  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const translationServiceFromParams = searchParams.get('translationService');

  const { pathname } = useLocation();
  const isInChapter = pathname.includes('chapter');

  const { activeChapter, chapter } = useChapterStore([
    'activeChapter',
    'chapter',
  ]);
  const { isInCurrentChapter, currentChapterIndex } = useChapterStatus(
    timestamp_start,
    timestamp_end,
    chapter.chapterize,
    activeChapter,
  );

  // const {
  //   mutateAsync: mutateUpdateTimestamp,
  //   isLoading: isUpdateTimestampLoading,
  // } = useMutation(updateTranslateTimestamp);

  // const { getVideoDetails } = useVideo();

  // const transcribedLanguageCode = allLanguage.filter(
  //   (item) => item.label === videoDetails?.transcribe_language,
  // );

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

    try {
      await updateTranslatedSegment({
        process_id: processId!,
        segment_id: _id!,
        segment_text: editInfo.text,
        language_code: translationLanguageFromParams!,
        translated_by: translationServiceFromParams!,
      });
    } catch (error) {
      setEditInfo((prev) => ({
        ...prev,
        text: timestamp_text,
      }));

      console.error(error);
    } finally {
      setIsEditing(false);

      showTranslatedTranscript({
        target_translation_iso_code: translationLanguageFromParams!,
      });
    }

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
  };

  const handleKeyEvent = async (
    event: React.KeyboardEvent<HTMLParagraphElement>,
  ) => {
    if (event.key === 'Enter') {
      handleSubmit();
    }
  };

  useEffect(() => {
    const decodedTranslatedTexts = textAreaValue(timestamp_text);

    setEditInfo((prev) => ({
      ...prev,
      text: decodedTranslatedTexts,
    }));
  }, [timestamp_text]);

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

  return (
    <div
      className={cn(
        'flex items-start py-[8px] px-5 h-full w-full min-w-0',
        isInCurrentChapter && 'bg-neutral-100',
      )}
    >
      <div className="h-full items-start gap-2 w-full bg-green-500/0">
        <div className="w-full h-full bg-red-500/0">
          <div
            className={cn(
              'bg-blue-500/0 w-full h-full flex flex-col min-w-0',
              isInChapter && 'flex-row gap-2',
            )}
          >
            {isInChapter && (
              <p
                className={cn(
                  'font-semibold text-[0.938rem] text-black bg-neutral-100 px-2 h-fit rounded-full mt-2',
                  isInCurrentChapter && 'bg-primary-500 text-white',
                )}
              >
                {currentChapterIndex}
              </p>
            )}

            <div>
              <div className="w-full flex gap-2 items-center">
                <p
                  className={cn(
                    'font-normal text-[0.938rem] leading-[1.75rem] text-left break-words p-1 outline-none bg-red-500/0 w-full cursor-pointer ',
                    active === timestamp_start &&
                      selectedCCToShow === 'translated' &&
                      'font-semibold',
                    isEditing && '',
                    (onDemandTranslation.inProgress || isUpdatingTimestamp) &&
                      'pointer-events-none',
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
                {(isUpdatingTimestamp ||
                  (onDemandTranslation.inProgress &&
                    onDemandTranslation.id === _id)) && (
                  <AnimatedLoader className="text-text-paragraph" />
                )}
              </div>

              <div className="mt-auto">
                {translationTargetLanguage.label ? (
                  <CaptionSmallPills
                    cpl={editInfo.cpl || timestamp_cpl}
                    wpm={editInfo.wpm || timestamp_wpm}
                    wps={editInfo.wps || timestamp_wps}
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleTranslate;
