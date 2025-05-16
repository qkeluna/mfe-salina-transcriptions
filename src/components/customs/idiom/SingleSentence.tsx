/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable array-callback-return */
/* eslint-disable consistent-return */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-restricted-syntax */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
import Icon from '@/assets/icons/Icon';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';

import Reload from '@/assets/icons/Reload';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import { copyText } from '@/lib/helpers/copyText';
import {
  confidenceColor,
  confidenceColorForTiptap,
  extractServerErrorMessage,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { idiomsLang } from '@/lib/lang/idiomTranscribedLang';
import { toastLang } from '@/lib/lang/toastLang';
import {
  TranscribeSentence,
  TranscribeWord,
} from '@/lib/typings/salinaV2/ISalinaTranscribe';
import { cn, getTranslationService } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
// import { TranscriptionType } from '@/zustand/stores/videoStore';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { AiOutlineCopy } from 'react-icons/ai';
import { IoMdSync } from 'react-icons/io';
import { IoCloudDoneOutline } from 'react-icons/io5';
import { useSearchParams } from 'react-router-dom';
import NotesDropdownContent from '../MakeWithAi/NotesDropdownContent';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';
import TranslatedWordRender from '../Translate/TranslatedWord';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import WordsSentence from './WordsSentence';
import useTranslate from '@/hooks/useTranslate';

type Props = TranscribeSentence & {
  isActive?: boolean;
  isTranslated?: boolean;
  sentenceAdded?: TranscribeSentence;
  sentenceLanguage: string;
  // setTranscription?: React.Dispatch<
  //   React.SetStateAction<TranscriptionType[] | undefined>
  // >;
  // transcription?: TranscriptionType[];
  sortedSentences?: any[];
  translatedSentencesDetails?: TranscribeSentence[];
  mappedIndex?: number;
  setIsTyping: (isTyping: boolean) => void;
};

/**
 * Renders a single transcribed sentence with associated idioms and translation options.
 * Manages editing state and handles interactions with the transcription service.
 *
 * @param {Props} props - The properties for the single sentence component.
 */
const SingleSentence = (props: Props) => {
  const [searchParams] = useSearchParams();
  const { socket } = useWebSocket();

  const processIdFromParams = searchParams.get('processId');
  const translationServiceFromParams = searchParams.get('translationService');
  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const [inProgress] = useState(false);
  const [reprocess, setReprocess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { theme } = useTheme();
  // const { isTranscriptionComplete, numberpagescached } = useVideoStore([
  //   'isTranscriptionComplete',
  //   'numberpagescached',
  // ]);

  const {
    // setTranscription,
    // transcription,
    mappedIndex,
    sentence,
    sentence_idx,
    idioms,
    timestamp_start,
    timestamp_end,
    isTranslated,
    sentenceAdded,
    sentenceLanguage,
    isActive,
    sortedSentences,
    translatedSentencesDetails,
    words,
    _id,
    setIsTyping,
    syncing_status,
  } = props;

  const [editInfo, setEditInfo] = useState({
    text: sentence,
    htmlContent: '',
    isInProgress: false,
  });
  // const queryClient = useQueryClient();

  const { handleGetTranslationTranscript, showTranslatedSegments } =
    useTranslate();

  const {
    scanParagraphsForHighlights,
    renderHighlightedText,
    searchQuery,
    isMatchCase,
  } = useHighlightSearch(isTranslated ? 'translated' : 'original');

  const idiomAdded = useMemo(() => {
    return sentenceAdded?.idioms ?? [];
  }, [sentenceAdded]);

  const combinedIdioms = useMemo(
    () =>
      idioms
        ?.sort(
          (a, b) =>
            (a.start_index ?? a.translated_start_index) -
            (b.start_index ?? b.translated_start_index),
        )
        .map((idiom, index) => ({
          ...idiom,
          ...idiomAdded[index],
        })),
    [idioms, idiomAdded, sentence],
  );

  const { translationTargetLanguage, hideTranslatedData, isWordCountMatch } =
    useTranslatedStore([
      'translationTargetLanguage',
      'hideTranslatedData',
      'isWordCountMatch',
    ]);

  const { jumpTime, videoControls } = useMoveTime();

  const {
    setShowNotes,
    setShowChatroom,
    setShowTranscriptWithCC,
    // closeCaptionDetails,
    selectedHighlightOption,
    isWordConfidenceOn,
    addPendingEdit,
    pendingEdits,
    isTranscriptEditing,
    isTranslationsEditing,
  } = transcribeStore([
    'setShowNotes',
    'setShowChatroom',
    'setShowTranscriptWithCC',
    'closeCaptionDetails',
    'selectedHighlightOption',
    'isWordConfidenceOn',
    'addPendingEdit',
    'pendingEdits',
    'isTranscriptEditing',
    'isTranslationsEditing',
  ]);
  const { setShowVideo } = videoPlayerStore(['setShowVideo']);
  const { setDefaultQuery, isBotTyping } = useChatStore([
    'setDefaultQuery',
    'isBotTyping',
  ]);

  const {
    selectedMenu,
    setIsReprocessCalled,
    addTranslatedSentencesDetails,
    setTranslatedSentencesDetails,
  } = useIdiomsStore([
    'selectedMenu',
    'setIsReprocessCalled',
    'addTranslatedSentencesDetails',
    'setTranslatedSentencesDetails',
  ]);

  const { reprocessSuggestedCorrection } = useIdiomServices();
  const { applyFosSuggestion } = useTranslateService();
  // const { updateSentenceTranslation } = syncTranscript();

  // const { updateTranscript } = syncTranscript();

  const determineModalWidth = useCallback(
    ({
      fos,
      translated_fos,
      suggested_correction,
      status,
    }: {
      fos: string;
      translated_fos: string;
      suggested_correction: string;
      status: string;
    }) => {
      if (
        !hideTranslatedData &&
        translationTargetLanguage.label &&
        translated_fos &&
        fos &&
        status !== 'applied'
      ) {
        if (
          translated_fos.length >= 150 ||
          fos.length >= 150 ||
          suggested_correction.length >= 150
        ) {
          return 'max-w-[50rem]';
        }

        return 'max-w-[30rem]';
      }

      if (fos) {
        if (fos.length >= 150) {
          return 'max-w-[30rem]';
        }

        if (fos.length >= 50) {
          return 'max-w-[20rem] min-w-[20rem]';
        }

        return 'max-w-[20rem]';
      }

      if (translated_fos && status !== 'applied') {
        if (
          translated_fos.length >= 150 ||
          suggested_correction.length >= 150
        ) {
          return 'max-w-[30rem]';
        }

        if (translated_fos.length >= 50 || suggested_correction.length >= 50) {
          return 'max-w-[20rem]';
        }

        return 'max-w-[20rem]';
      }

      return 'max-w-[15rem]';
    },
    [hideTranslatedData, translationTargetLanguage],
  );

  const handleUpdateSentence = async ({
    suggested_correction,
    translated_replace_phrase_start_index,
    translated_replace_phrase_end_index,
    sentence: wholeSentence,
    translated_source: phraseToBeReplaced,
    reference,
    sentence_id,
    idiomIndex,
  }: {
    sentence: string;
    suggested_correction: string;
    translated_replace_phrase_start_index: number;
    translated_replace_phrase_end_index: number;
    translated_source: string;
    reference: number;
    sentence_id: string;
    idiomIndex: number;
  }) => {
    // setInProgress(true);

    console.log({
      translated_replace_phrase_start_index,
    });

    console.log({
      suggested_correction,
      translated_replace_phrase_start_index,
      translated_replace_phrase_end_index,
      sentence: wholeSentence,
      translated_source: phraseToBeReplaced,
      reference,
      sentence_id,
    });

    const oldData = translatedSentencesDetails;

    const newData = oldData?.map((item) => {
      if (item._id === sentence_id) {
        return { ...item, refetching: true };
      }
      return item;
    });

    if (newData) {
      setTranslatedSentencesDetails(newData);
    }

    const modelUsed = getTranslationService(isWordCountMatch);

    try {
      const response = await applyFosSuggestion({
        process_id: processIdFromParams!,
        target_translation_iso_code: translationLanguageFromParams!,
        translated_by: modelUsed,
        sentence_id,
        idiom_indices: [idiomIndex],
      });

      const { data } = response;

      const refetchData = {
        _id: data.id,
        idioms_available: data.idioms_available,
        sentence: data.timestamp_text,
        sentence_idx: mappedIndex!,
        timestamp_start: data.timestamp_start,
        timestamp_end: data.timestamp_end,
        version: data.version,
        idioms: data.idioms || [],
        words: data.words.map((word) => ({
          _id: word.id,
          timestamp_text: word.timestamp_text,
          timestamp_start: word.timestamp_start,
          timestamp_end: word.timestamp_end,
          speaker: word.speaker || undefined,
        })),
      };

      addTranslatedSentencesDetails([refetchData], {
        processId: processIdFromParams!,
        modelUsed,
        languageIsoCode: translationLanguageFromParams!,
      });

      // handleGetTranslationTranscript, showTranslatedSegments

      handleGetTranslationTranscript({
        language: {
          label: translationLanguageFromParams!,
          value: translationLanguageFromParams!,
        },
        isWordCountMatchPayload: isWordCountMatch,
        fetchApi: true,
      });

      showTranslatedSegments({
        target_translation_iso_code: translationLanguageFromParams!,
        isWordCountMatchPayload: isWordCountMatch,
        process_id: processIdFromParams!,
        model_used: modelUsed,
        fetchApi: true,
      });
    } catch (error) {
      const escapeEvent = new KeyboardEvent('keydown', {
        key: 'Escape',
        code: 'Escape',
        keyCode: 27, // Escape key code
        bubbles: true,
        cancelable: true,
      });

      // Dispatch the Escape key event on the document to close the dropdown
      document.dispatchEvent(escapeEvent);
      console.error(error);
    }

    // const translatedReplacePhraseStartIndex =
    //   translated_replace_phrase_start_index;
    // const translatedReplacePhraseEndIndex = translated_replace_phrase_end_index;
    // if (translatedReplacePhraseStartIndex === -1) {
    //   return;
    // }
    // // Identify which _id covers the fos
    // let charCount = 0;
    // const coverageSegment = [];
    // let relativeIndexSegment: number = 0;
    // for (const segment of segments) {
    //   const segmentStartIndex = charCount;
    //   const segmentEndIndex = charCount + segment.timestamp_text.length;
    //   charCount = segmentEndIndex + 1;
    //   // Check if the start of the fos text falls within the current segment
    //   const fosStartsInSegment =
    //     segmentStartIndex <= translatedReplacePhraseStartIndex &&
    //     translatedReplacePhraseStartIndex < segmentEndIndex;
    //   // Check if the end of the fos text falls within the current segment
    //   const fosEndsInSegment =
    //     segmentStartIndex <= translatedReplacePhraseEndIndex &&
    //     translatedReplacePhraseEndIndex < segmentEndIndex;
    //   // Check if the fos text spans across the entire current segment
    //   const fosCoverTheSegment =
    //     translatedReplacePhraseStartIndex < segmentStartIndex &&
    //     translatedReplacePhraseEndIndex >= segmentEndIndex;
    //   if (fosStartsInSegment || fosEndsInSegment || fosCoverTheSegment) {
    //     coverageSegment.push(segment);
    //     if (fosStartsInSegment) {
    //       const relativeStartIndex = Math.abs(
    //         segmentStartIndex - translatedReplacePhraseStartIndex,
    //       );
    //       relativeIndexSegment = relativeStartIndex;
    //     }
    //   }
    // }
    // const combinedTextOfCoverageSegments = coverageSegment
    //   .map((coverSegment) => coverSegment.timestamp_text.trim())
    //   .join(' ');
    // const firstPart = combinedTextOfCoverageSegments.slice(
    //   0,
    //   relativeIndexSegment,
    // );
    // const lastPart = combinedTextOfCoverageSegments.slice(
    //   translatedReplacePhraseEndIndex,
    // );
    // const text = `${firstPart} ${suggested_correction!} ${lastPart}`.split(' ');
    // const wordsPerObject = Math.ceil(text.length / coverageSegment.length);
    // const chunks: string[] = [];
    // for (let i = 0; i < text.length; i += wordsPerObject) {
    //   chunks.push(text.slice(i, i + wordsPerObject).join(' '));
    // }
    // const apply = coverageSegment.map((segment, idx) => ({
    //   ...segment,
    //   timestamp_text: chunks[idx],
    // }));
    // try {
    //   const promises = apply.map((updatedSegment) => {
    //     return updateTranslatedSegment({
    //       process_id: processIdFromParams!,
    //       segment_id: updatedSegment._id,
    //       segment_text: updatedSegment.timestamp_text.trim(),
    //       language_code: translationLanguageFromParams!,
    //       translated_by: isWordCountMatch
    //         ? 'o1-mini'
    //         : translationServiceFromParams!,
    //       timestamp_start: updatedSegment.timestamp_start,
    //       timestamp_end: updatedSegment.timestamp_end,
    //     });
    //   });
    //   // Wait for all update promises to resolve
    //   await Promise.all(promises);
    //   // After all updates are done, you can call another API or perform other actions
    //   const partBeforeTheSuggestedCorrection = wholeSentence.slice(
    //     0,
    //     translated_replace_phrase_start_index,
    //   );
    //   const partAfterTheSuggestedCorrection = wholeSentence.slice(
    //     translated_replace_phrase_start_index + phraseToBeReplaced.length,
    //   );
    //   const updatedSentence = `${partBeforeTheSuggestedCorrection}${suggested_correction}${partAfterTheSuggestedCorrection}`;
    //   // await updateTranslatedSetence({
    //   //   language: translationLanguageFromParams!,
    //   //   model: translationServiceFromParams!,
    //   //   process_id: processIdFromParams!,
    //   //   sentence: updatedSentence,
    //   //   timestamp_start,
    //   //   reference,
    //   // });
    //   await updateSentenceTranslation({
    //     language: translationLanguageFromParams!,
    //     model: isWordCountMatch ? 'gpt_o1-mini' : translationServiceFromParams!,
    //     process_id: processIdFromParams!,
    //     sentence: updatedSentence,
    //     timestamp_start,
    //     reference,
    //   });
    //   // await handleGetTranslationTranscript({
    //   //   // target_translation_iso_code: translationLanguageFromParams!,
    //   //   language: translationTargetLanguage!,
    //   //   isWordCountMatchPayload: isWordCountMatch,
    //   // });
    //   await showTranslatedSentences({
    //     target_translation_iso_code: translationLanguageFromParams!,
    //     isWordCountMatchPayload: isWordCountMatch,
    //     callApi: true,
    //   });
    //   setInProgress(false);
    // } catch (error) {
    //   setInProgress(false);
    //   console.error(error);
    // }
  };

  const moveCurrentTime = (timestamp: string) => {
    const time = timestampToSeconds(timestamp) + 0.01;
    jumpTime({ time, pauseVideo: true });
  };

  const latestPendingEdit = useMemo(() => {
    const sentencePendingEdits = pendingEdits[_id];
    return sentencePendingEdits?.at(-1);
  }, [pendingEdits, _id]);

  const generateHighlightedHtml = () => {
    if (!words || words.length === 0) return sentence;

    return words
      .map((textData, index) => {
        const wordText = textData?.word || textData?.timestamp_text;
        let wordSpan = '';

        if (isEditing && isWordConfidenceOn) {
          if (textData?.confidence && textData.confidence < 0.8) {
            wordSpan = `<mark ${confidenceColorForTiptap(textData?.confidence || 100, theme)}>${wordText}</mark>`;
          } else {
            wordSpan = `<span>${wordText}</span>`;
          }
        } else {
          wordSpan = `<span class="${isWordConfidenceOn && confidenceColor(textData?.confidence || 100, theme)} rounded-[4px] px-[1px]">${wordText}</span>`;
        }

        const spaceSpan = index < words.length - 1 ? '<span> </span>' : '';
        return wordSpan + spaceSpan;
      })
      .join('');
  };

  const handleOnInputChange = (text: string, htmlContent: string) => {
    setIsTyping(true);

    setEditInfo({
      text,
      htmlContent,
      isInProgress: true,
    });
  };

  const handleSave = async (plainText: string, htmlContent: string) => {
    const sentenceUpdate = {
      timestamp_text: plainText,
      htmlContent,
      isInProgress: false,
      timestamp_start,
      timestamp_end,
      sentence_id: _id,
    };

    setIsTyping(false);
    setIsEditing(false);

    if (latestPendingEdit?.timestamp_text !== plainText) {
      addPendingEdit(_id, sentenceUpdate);
    }
  };

  const idiomDetection = useMemo(() => {
    if (!idioms || selectedMenu !== 'figurative language' || !combinedIdioms)
      return undefined;

    // render idioms if there is idioms in response
    const parts = [];
    let lastIndex = 0;

    combinedIdioms?.forEach(
      (
        {
          fos,
          figure_of_speech_meaning,
          start_index,
          figure_of_speech_type,
          translated_fos,
          translated_start_index,
          translated_end_index,
          end_index,
          suggested_correction,
          // replace_start: translated_replace_phrase_start_index,
          // replace_end: translated_replace_phrase_end_index,
          translated_source,
          reference,
          status,
        },
        idiomIndex,
      ) => {
        // for multiple idiom use start_index

        const missingIndexes =
          (isTranslated && translated_start_index == null) ||
          (isTranslated && translated_end_index == null) ||
          start_index == null ||
          end_index == null;

        if (
          (status === 'applied' && isTranslated) ||
          (reference == null && isTranslated) ||
          missingIndexes
        ) {
          return [sentence];
        }

        const detectedFigureOfSpeech = isTranslated ? translated_fos : fos;

        const startIndex = isTranslated ? translated_start_index : start_index;
        const endIndex = startIndex + detectedFigureOfSpeech.length;

        const paddingXandY = '1rem';

        const idiomDetectedInSentence = sentence.slice(startIndex, endIndex);

        const sentenceBeforeFos = sentence.slice(lastIndex, startIndex);

        parts.push(sentenceBeforeFos);

        if (detectedFigureOfSpeech) {
          parts.push(
            <ContextMenu
              modal={false}
              key={`${detectedFigureOfSpeech}-${idiomIndex}`}
            >
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger
                  onClick={(e) => e.stopPropagation()}
                  asChild
                  className=""
                >
                  <ContextMenuTrigger
                    className={cn(
                      'data-[state=open]:bg-[#FBD0D0] bg-primary-100 cursor-pointer px-1 hover:bg-[#FBD0D0] text-black rounded-md',
                      isTranslated &&
                        'bg-salina-green-400 hover:bg-[#C0E9CF] data-[state=open]:bg-[#C0E9CF]',
                    )}
                  >
                    {detectedFigureOfSpeech}
                  </ContextMenuTrigger>
                </DropdownMenuTrigger>

                <ContextMenuContent className="flex">
                  {idiomsLang.idiomsMenus.map((idiomMenu) => {
                    if (idiomMenu.hasSubMenu) {
                      return (
                        <ContextMenuSub key={idiomMenu.id}>
                          <ContextMenuSubTrigger
                            hasChevron={false}
                            className={cn(
                              '',
                              isBotTyping && 'pointer-events-none opacity-50',
                            )}
                          >
                            <div className="flex justify-between gap-2">
                              <p className="">{idiomMenu.label}</p>
                              <p className="w-[1.2rem]">{idiomMenu.icon}</p>
                            </div>
                          </ContextMenuSubTrigger>
                          <NotesDropdownContent
                            content={detectedFigureOfSpeech}
                            contextMenu
                          />
                        </ContextMenuSub>
                      );
                    }
                    return (
                      <ContextMenuItem
                        key={`idiomMenu-key-${idiomMenu.id}-${idiomMenu.label}`}
                        onMouseUp={() => {
                          setDefaultQuery({ query: '', aiSearch: false });
                        }}
                        onClick={() => {
                          setShowVideo(false);
                          setShowTranscriptWithCC(false);
                          if (idiomMenu.id === idiomsLang.idiomsMenus[0].id) {
                            setShowChatroom(true);
                            setShowNotes(false);
                            setDefaultQuery({
                              query: detectedFigureOfSpeech,
                              aiSearch: false,
                            });

                            return;
                          }

                          if (idiomMenu.id === idiomsLang.idiomsMenus[1].id) {
                            setShowChatroom(true);
                            setShowNotes(false);
                            setDefaultQuery({
                              query: detectedFigureOfSpeech,
                              aiSearch: true,
                            });
                          }
                        }}
                        className={cn(
                          'cursor-pointer flex items-center gap-2',
                          idiomMenu.id === idiomsLang.idiomsMenus[1].id &&
                            isBotTyping &&
                            'opacity-30 pointer-events-none',
                        )}
                      >
                        <p>{idiomMenu.label}</p>
                        <p className="w-[1.2rem]">{idiomMenu.icon}</p>
                      </ContextMenuItem>
                    );
                  })}
                </ContextMenuContent>

                <DropdownMenuContent
                  className={cn(
                    'bg-background-main shadow-lg rounded-md w-fit max-w-[30rem] p-0 ml-5 mb-5 min-w-[15rem]',

                    determineModalWidth({
                      status: status!,
                      fos: fos!,
                      translated_fos: translated_fos!,
                      suggested_correction: suggested_correction!,
                    }),
                  )}
                >
                  <div className="">
                    <div className="flex justify-end border-b border-b-borderColor-400">
                      <DropdownMenuItem className="p-0 focus:bg-transparent">
                        <Button
                          id="close-button-sentence"
                          className=""
                          variant="ghost"
                          icon={<Icon.Close className={cn('w-4')} />}
                        />
                      </DropdownMenuItem>
                    </div>

                    {/* // figure of speech */}
                    <div
                      className={cn(
                        '',
                        translationTargetLanguage.label &&
                          !hideTranslatedData &&
                          translated_fos &&
                          fos &&
                          status !== 'applied' &&
                          'grid grid-cols-2',
                      )}
                    >
                      {fos && (
                        <div
                          className="py-2 "
                          style={{ paddingInline: paddingXandY }}
                        >
                          <div className="flex justify-between items-center text-[.8rem] mb-2">
                            <p className="uppercase text-[1em] font-semibold ">
                              {sentenceLanguage}
                            </p>
                            <p className="border border-[#1462EC] bg-[#E6ECFC] text-[#1462EC] text-[.9em] px-[.7rem] py-[.1rem] rounded-md">
                              {figure_of_speech_type}
                            </p>
                          </div>

                          <div>
                            <p className="font-medium text-primary-500">
                              {fos}
                            </p>
                          </div>
                        </div>
                      )}

                      {translationTargetLanguage.label &&
                        !hideTranslatedData &&
                        status !== 'applied' &&
                        translated_fos && (
                          <div
                            className="py-2 border-l border-stroke-card"
                            style={{ paddingInline: paddingXandY }}
                          >
                            <div className="flex justify-between items-center text-[.8rem] mb-2 ">
                              <p className="uppercase text-[1em] font-semibold ">
                                {translationTargetLanguage.label}
                              </p>

                              <p
                                className={cn(
                                  'hidden border border-[#1462EC] bg-[#E6ECFC] text-[#1462EC] text-[.9em] px-[.7rem] py-[.1rem] rounded-md',
                                )}
                              >
                                {figure_of_speech_type}
                              </p>
                            </div>

                            <p className="font-medium break-words text-salina-green-500">
                              {translated_fos}
                            </p>
                          </div>
                        )}
                    </div>

                    {/* // figure of speech meaning */}
                    <div
                      className={cn(
                        '',
                        translationTargetLanguage.label &&
                          !hideTranslatedData &&
                          translated_fos &&
                          status !== 'applied' &&
                          fos &&
                          'grid grid-cols-2',
                      )}
                    >
                      {fos && (
                        <div
                          className={cn(
                            'pt-2 pb-2 bg-home-card border-stroke-card border-t ',
                            translationTargetLanguage.label &&
                              !hideTranslatedData &&
                              translated_fos &&
                              'border-t border-stroke-card',
                            // theme === 'light' && 'bg-gray-100',
                          )}
                          style={{ paddingInline: paddingXandY }}
                        >
                          <p className="">{figure_of_speech_meaning} </p>
                        </div>
                      )}

                      {translationTargetLanguage.label &&
                        !hideTranslatedData &&
                        status !== 'applied' &&
                        translated_fos && (
                          <div
                            className="flex flex-col h-full gap-3 pt-3 border-t border-l border-stroke-card bg-home-card"
                            style={{ paddingInline: paddingXandY }}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-[.5rem] bg-input-and-foreground-main py-[.1rem] px-[.4rem] rounded-md">
                                  <span className="bg-salina-green-500 aspect-square w-[.45rem] rounded-full" />
                                  <p className="uppercase text-[14px] font-bold ">
                                    suggested change
                                  </p>
                                </div>
                              </div>

                              <div className="">
                                <p className="break-words">
                                  {reprocess && (
                                    <Skeleton
                                      key={`seuggestedChange-skeleton-key-${suggested_correction}`}
                                      className={cn('h-[5rem]')}
                                    />
                                  )}
                                  {!reprocess && suggested_correction}
                                </p>
                              </div>
                            </div>

                            <div
                              className={cn(
                                'flex items-center justify-between pb-2 mt-auto',
                                reprocess && 'pointer-events-none opacity-30',
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <Button
                                  id="copy-button-sentence"
                                  variant="ghost"
                                  className="flex items-center justify-center w-5 h-5 p-0"
                                  onClick={() => {
                                    copyText(suggested_correction!);
                                  }}
                                  icon={
                                    <AiOutlineCopy className="text-base text-black dark:text-white dark:hover:text-black" />
                                  }
                                />

                                <Button
                                  id="reload-button-sentence"
                                  variant="ghost"
                                  className="flex items-center justify-center w-5 h-5 p-0"
                                  icon={<Reload className="w-4 h-4" />}
                                  onClick={async () => {
                                    setReprocess(true);
                                    try {
                                      await reprocessSuggestedCorrection({
                                        idiom_idx: idiomIndex,
                                        language_code:
                                          translationLanguageFromParams!,
                                        model: translationServiceFromParams!,
                                        sentence_idx,
                                        process_id: processIdFromParams!,
                                      });
                                      socket.emit(
                                        'join_room',
                                        processIdFromParams!,
                                      );
                                      setIsReprocessCalled(true);
                                    } catch (error) {
                                      const { message, serverResponse } =
                                        extractServerErrorMessage(error);

                                      toast({
                                        variant: 'destructive',
                                        title: toastLang.error,
                                        description:
                                          message ||
                                          serverResponse ||
                                          'try again',
                                      });
                                    }
                                  }}
                                />
                              </div>
                              <DropdownMenuItem
                                id="apply-button-sentence"
                                className="cursor-pointer bg-black rounded-md text-white focus:bg-black/80 focus:text-white text-[.8rem] px-2.5 py-1"
                                onSelect={(e) => {
                                  // console.log('onSelect');
                                  e.preventDefault();

                                  //                         translated_start_index,
                                  // translated_end_index,

                                  handleUpdateSentence({
                                    sentence,
                                    suggested_correction: suggested_correction!,
                                    translated_replace_phrase_end_index:
                                      endIndex,
                                    translated_replace_phrase_start_index:
                                      translated_start_index,
                                    translated_source: translated_source!,
                                    reference: reference!,
                                    sentence_id: _id,
                                    idiomIndex,
                                  });
                                }}
                                // onClick={() => {

                                // }}
                              >
                                Apply
                              </DropdownMenuItem>
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </ContextMenu>,
          );
        } else {
          parts.push(idiomDetectedInSentence);
        }

        lastIndex = endIndex;
      },
    );

    parts.push(sentence.slice(lastIndex));
    return parts;
  }, [
    editInfo,
    idioms,
    selectedMenu,
    combinedIdioms,
    isTranslated,
    sentence,
    reprocess,
    translatedSentencesDetails,
  ]);

  // const callShowTranslatedSentence = async () => {
  //   await handleGetTranslationTranscript({
  //     language: translationTargetLanguage!,
  //     isWordCountMatchPayload: isWordCountMatch,
  //   });
  //   setReprocess(false);
  // };

  const renderWords = useMemo(() => {
    if (words && words.length > 0) {
      return words.map((textData: any) => {
        return (
          <p
            className={cn(
              'inline-flex items-center justify-center',
              // selectedHighlightOption === 'option3' &&
              //   timestampToSeconds(activeWordKey?.timestamp_start || '') >=
              //     timestampToSeconds(textData.timestamp_start) &&
              //   'text-white bg-[#E05044]',
            )}
            onClick={() => {
              if (!isTranslationsEditing && !isTranscriptEditing) {
                jumpTime({
                  time: timestampToSeconds(textData?.timestamp_start),
                });
                videoControls({
                  play: false,
                });
              }
            }}
          >
            <p
              className={cn(
                'inline-flex rounded-[4px] z-10 relative break-words ml-1 h-[1.2rem] justify-center items-center text-transcript',
                !isTranscriptEditing &&
                  'hover:bg-accent-main hover:text-white cursor-pointer',
                isWordConfidenceOn &&
                  confidenceColor(textData?.confidence || 100, theme),
                // selectedHighlightOption === 'option1' &&
                //   timestampToSeconds(textData.timestamp_start) >=
                //     timestampToSeconds(activeWordKey?.timestamp_start || '') &&
                //   timestampToSeconds(textData.timestamp_end) <=
                //     timestampToSeconds(activeWordKey?.timestamp_end || '') &&
                //   'text-white bg-[#E05044]',
              )}
            >
              {textData.timestamp_text || textData.word}
            </p>
          </p>
        );
      });
    }

    return <span className="text-xs opacity-40">[add caption here]</span>;
  }, [isWordConfidenceOn, theme, words, isTranscriptEditing]);

  const renderSentence = useMemo(() => {
    if (isEditing && !isTranslationsEditing) {
      const htmlContent =
        latestPendingEdit?.htmlContent ||
        editInfo.htmlContent ||
        generateHighlightedHtml() ||
        '';

      return (
        <span className="break-words text-text-paragraph w-full">
          <EditableContent
            id={`editable-sentence-${_id}`}
            content={htmlContent}
            onChange={handleOnInputChange}
            onBlur={handleSave}
            resetIndex={mappedIndex}
          />
        </span>
      );
    }

    if (latestPendingEdit) {
      return (
        <div
          className="w-full !text-transcript"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: latestPendingEdit.htmlContent }}
        />
      );
    }

    if (isActive && !isTranslationsEditing && !isTranscriptEditing) {
      return <WordsSentence wordsArray={words as TranscribeWord[]} />;
    }

    if (!idiomDetection) {
      if (isTranslated && isEditing) {
        const wordsText = words.map((word) => word.timestamp_text).join(' ');

        return (
          <span className="break-words text-text-paragraph w-full">
            <EditableContent
              id={`editable-sentence-${_id}`}
              content={
                latestPendingEdit?.htmlContent || editInfo.text || wordsText
              }
              onChange={handleOnInputChange}
              onBlur={handleSave}
              resetIndex={mappedIndex}
            />
          </span>
        );
      }

      return (
        <p
          className="cursor-pointer text-transcript"
          onClick={() => {
            if (isEditing) return;
            if (isTranslationsEditing) {
              setIsEditing(true);
            }
            if (!isTranslationsEditing && !isTranscriptEditing) {
              moveCurrentTime(timestamp_start);
            }
          }}
        >
          {isTranslated ? (
            <TranslatedWordRender
              words={words}
              isTranscriptEditing={isTranscriptEditing}
              isTranslationsEditing={isTranslationsEditing}
            />
          ) : (
            renderWords
          )}
        </p>
      );
    }

    return idiomDetection.map((partOfSentence, index) => (
      <span
        key={index}
        className="break-words text-[15px] text-text-paragraph min-w-0"
        // onBlur={() => {
        //   if (selectedMenu !== 'off') return;

        //   handleSubmit();
        // }}
        // onKeyDown={handleKeyEvent}
      >
        {partOfSentence}
      </span>
    ));
  }, [
    isEditing,
    editInfo,
    idiomDetection,
    sentence,
    selectedHighlightOption,
    isWordConfidenceOn,
    theme,
    isTranscriptEditing,
    isTranslationsEditing,
    latestPendingEdit,
  ]);

  const renderSingleSentence = () => {
    try {
      if (searchQuery) {
        // For translated content, we might not have words array
        if (isTranslated) {
          return (
            <span className="text-transcript">
              {renderHighlightedText(
                sentence || '',
                mappedIndex !== undefined
                  ? Number(mappedIndex)
                  : Number(sentence_idx),
              )}
            </span>
          );
        }

        // For original content, try to use words array
        if (!words || !Array.isArray(words)) {
          return (
            <span className="text-transcript">
              {renderHighlightedText(
                sentence || '',
                mappedIndex !== undefined
                  ? Number(mappedIndex)
                  : Number(sentence_idx),
              )}
            </span>
          );
        }

        const combinedWords = words
          .map((word: any) => word.timestamp_text || word.word)
          .join(' ');

        return (
          <span className="text-transcript">
            {renderHighlightedText(
              combinedWords,
              mappedIndex !== undefined
                ? Number(mappedIndex)
                : Number(sentence_idx),
            )}
          </span>
        );
      }

      return renderSentence;
    } catch (error) {
      console.error(error);
      return <span>{sentence || ''}</span>;
    }
  };

  useEffect(() => {
    let transcript: any[] = [];

    if (translatedSentencesDetails?.length) {
      transcript = translatedSentencesDetails.map((item, idx) => ({
        ...item,
        _mapped_index: mappedIndex !== undefined ? mappedIndex : idx,
      }));
    } else {
      transcript = sortedSentences || [];
    }

    scanParagraphsForHighlights(transcript, searchQuery);
  }, [
    sortedSentences,
    translatedSentencesDetails,
    searchQuery,
    isTranslated,
    isMatchCase,
    mappedIndex,
  ]);

  // useEffect(() => {
  //   socket.on('Status', (data: string) => {
  //     const parseData = JSON.parse(data);

  //     // if (parseData.status_translated === 'regenerated') {
  //     //   callShowTranslatedSentence();
  //     // }
  //   });

  //   // return () => {
  //   //   socket.off('Status');
  //   // };
  // }, [reprocess]);

  useEffect(() => {
    if (isEditing) {
      setEditInfo((prev) => ({
        ...prev,
        text: sentence,
        htmlContent: generateHighlightedHtml(),
      }));
    }
  }, [isEditing, words]);

  // Handles the setting of the edit info when the latest pending edit changes
  useEffect(() => {
    if (latestPendingEdit) {
      const text = latestPendingEdit.timestamp_text;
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
      setEditInfo({
        text: sentence,
        htmlContent: generateHighlightedHtml(),
        isInProgress: false,
      });
    }
  }, [sentence_idx, latestPendingEdit]);

  // Handles the focus and cursor placement when editing a sentence
  useEffect(() => {
    if (isEditing) {
      const editableElement = document.querySelector(
        `#editable-sentence-${_id}`,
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

  if (isTranslated && inProgress) {
    return (
      <div className={cn('h-[100%] space-y-[1rem]')}>
        {Array.from({ length: 1 }).map((_, idx) => {
          return (
            <Skeleton
              key={`learn-skeleton-key-${Math.random() + idx}`}
              className={cn('h-[100%]')}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-start gap-2 bg-red-500/0',
        !isTranslated && hideTranslatedData && 'px-[9rem]',
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 text-text-paragraph',
          isTranslated && 'hidden',
        )}
      >
        <p className="tabular-nums">
          {(mappedIndex! + 1).toString().padStart(3, '0')}
        </p>
        <Icon.ArrowLeftTriangle className="flex-shrink-0 w-3" />
      </div>

      <div className="flex flex-col gap-1">
        <p
          className={cn(
            'flex-1 min-w-0 break-words text-text-paragraph',
            isActive &&
              (selectedHighlightOption === 'off' || !selectedHighlightOption) &&
              'font-semibold',
            selectedMenu !== 'figurative language' && 'flex',
          )}
          onClick={() => {
            if (isEditing) return;

            if (isTranscriptEditing) {
              setIsEditing(true);
            }
          }}
        >
          {renderSingleSentence()}
        </p>

        <div
          className={cn(
            'flex gap-1 items-center text-[10px] text-[#64748b]',
            (isTranscriptEditing || isTranslationsEditing) && 'hidden',
          )}
        >
          {syncing_status === 'synced' && (
            <>
              <IoCloudDoneOutline className="w-4 h-4 text-salina-green-500" />
              <p className="text-salina-green-500">Saved to cloud</p>
            </>
          )}
          {syncing_status === 'pending' && (
            <>
              <IoMdSync className="w-4 h-4 animate-pulse" />
              <p className="animate-pulse">Saving...</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(SingleSentence);
