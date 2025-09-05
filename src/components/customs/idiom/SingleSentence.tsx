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
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from '@/components/ui/use-toast';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import useMoveTime from '@/hooks/useMoveTime';
import useTranslate from '@/hooks/useTranslate';
import { copyText } from '@/lib/helpers/copyText';
import {
  confidenceColor,
  confidenceColorForTiptap,
  extractServerErrorMessage,
  timestampToSeconds,
} from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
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
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { AiOutlineCopy } from 'react-icons/ai';
import { IoMdSync } from 'react-icons/io';
import { IoCloudDoneOutline } from 'react-icons/io5';
import { useSearchParams } from 'react-router-dom';
import NotesDropdownContent from '../MakeWithAi/NotesDropdownContent';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import MissingTranscriptButton from '../Transcript/MissingTranscriptButton';
import EditableContent from '../Transcription/NewWorkflow/EditableContent';
import TranslatedWordRender from '../Translate/TranslatedWord';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import WordsSentence from './WordsSentence';

type Props = TranscribeSentence & {
  isActive?: boolean;
  isTranslated?: boolean;
  sentenceAdded?: TranscribeSentence;
  sentenceLanguage: string;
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
  const [searchParams, setSearchParams] = useSearchParams();
  const { socket } = useWebSocket();

  const processIdFromParams = searchParams.get('processId');
  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const [inProgress, setInProgress] = useState(false);
  // const [reprocess, setReprocess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { theme } = useTheme();
  const {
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
    version,
    is_missing_transcript,
    missing_transcript_duration,
    reprocess_status,
  } = props;

  const [editInfo, setEditInfo] = useState({
    text: sentence,
    htmlContent: '',
    isInProgress: false,
  });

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
    selectedHighlightOption,
    isWordConfidenceOn,
    addPendingEdit,
    pendingEdits,
    isTranscriptEditing,
    isTranslationsEditing,
    setActiveSidePannel,
    activeSidePannel,
  } = transcribeStore([
    'setShowNotes',
    'setShowChatroom',
    'selectedHighlightOption',
    'isWordConfidenceOn',
    'addPendingEdit',
    'pendingEdits',
    'isTranscriptEditing',
    'isTranslationsEditing',
    'setActiveSidePannel',
    'activeSidePannel',
  ]);
  const { setDefaultQuery, isBotTyping } = useChatStore([
    'setDefaultQuery',
    'isBotTyping',
  ]);

  const {
    selectedMenu,
    isReprocessCalled,
    setIsReprocessCalled,
    addTranslatedSentencesDetails,
    setTranslatedSentencesDetails,
  } = useIdiomsStore([
    'selectedMenu',
    'isReprocessCalled',
    'setIsReprocessCalled',
    'addTranslatedSentencesDetails',
    'setTranslatedSentencesDetails',
  ]);

  const { reprocessSuggestedCorrection } = useIdiomServices();
  const { applyAllSuggestionsMutationFn } = useTranslateService();

  const {
    mutate: applyAllSuggestionsMutation,
    isLoading: isLoadingApplyAllSuggestionsApi,
  } = applyAllSuggestionsMutationFn();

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

  const handleApplyAllSuggestions = async ({
    sentence_id,
    idiomIndex,
  }: {
    sentence_id: string;
    idiomIndex: number;
  }) => {
    setInProgress(true);
    const oldData = translatedSentencesDetails;

    /**
     * INFO: different logic when user click apply all suggestions for translated and original component
     *
     * * for translated, we need to show the loading state inside the component it self (SingleSentence.tsx)
     * * for original, we need to show the loading state outside the component (Sentences.tsx)
     * to make sure it will run smoothly
     */
    const newData = oldData?.map((item) => {
      if (item._id === sentence_id) {
        return { ...item, refetching: !isTranslated };
      }
      return item;
    });

    if (newData) {
      setTranslatedSentencesDetails(newData);
    }

    const modelUsed = getTranslationService(isWordCountMatch);

    applyAllSuggestionsMutation(
      {
        process_id: processIdFromParams!,
        target_translation_iso_code: translationLanguageFromParams!,
        translated_by: modelUsed,
        sentence_id,
        idiom_indices: [idiomIndex],
      },
      {
        onSuccess: (response) => {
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
        },

        onError: (error) => {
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
        },

        onSettled: () => {
          setInProgress(false);
        },
      },
    );

    // try {
    //   const response = await applyFosSuggestion({
    //     process_id: processIdFromParams!,
    //     target_translation_iso_code: translationLanguageFromParams!,
    //     translated_by: modelUsed,
    //     sentence_id,
    //     idiom_indices: [idiomIndex],
    //   });

    //   const { data } = response;

    //   const refetchData = {
    //     _id: data.id,
    //     idioms_available: data.idioms_available,
    //     sentence: data.timestamp_text,
    //     sentence_idx: mappedIndex!,
    //     timestamp_start: data.timestamp_start,
    //     timestamp_end: data.timestamp_end,
    //     version: data.version,
    //     idioms: data.idioms || [],
    //     words: data.words.map((word) => ({
    //       _id: word.id,
    //       timestamp_text: word.timestamp_text,
    //       timestamp_start: word.timestamp_start,
    //       timestamp_end: word.timestamp_end,
    //       speaker: word.speaker || undefined,
    //     })),
    //   };

    //   addTranslatedSentencesDetails([refetchData], {
    //     processId: processIdFromParams!,
    //     modelUsed,
    //     languageIsoCode: translationLanguageFromParams!,
    //   });

    //   handleGetTranslationTranscript({
    //     language: {
    //       label: translationLanguageFromParams!,
    //       value: translationLanguageFromParams!,
    //     },
    //     isWordCountMatchPayload: isWordCountMatch,
    //     fetchApi: true,
    //   });

    //   showTranslatedSegments({
    //     target_translation_iso_code: translationLanguageFromParams!,
    //     isWordCountMatchPayload: isWordCountMatch,
    //     process_id: processIdFromParams!,
    //     model_used: modelUsed,
    //     fetchApi: true,
    //   });
    // } catch (error) {
    //   const escapeEvent = new KeyboardEvent('keydown', {
    //     key: 'Escape',
    //     code: 'Escape',
    //     keyCode: 27, // Escape key code
    //     bubbles: true,
    //     cancelable: true,
    //   });

    //   // Dispatch the Escape key event on the document to close the dropdown
    //   document.dispatchEvent(escapeEvent);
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
      .map((textData) => {
        const wordText = textData?.word || textData?.timestamp_text;

        if (isEditing && isWordConfidenceOn) {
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
                      'cursor-pointer rounded-md bg-primary-100 px-1 text-black hover:bg-[#FBD0D0] data-[state=open]:bg-[#FBD0D0]',
                      isTranslated &&
                        'bg-salina-green-400 hover:bg-[#C0E9CF] data-[state=open]:bg-[#C0E9CF]',
                    )}
                  >
                    {detectedFigureOfSpeech}
                  </ContextMenuTrigger>
                </DropdownMenuTrigger>

                <ContextMenuContent className="hidden">
                  {/* TODO: remove hidden class when the context menu is enabled */}
                  {idiomsLang.idiomsMenus.map((idiomMenu) => {
                    if (idiomMenu.hasSubMenu) {
                      return (
                        <ContextMenuSub key={idiomMenu.id}>
                          <ContextMenuSubTrigger
                            hasChevron={false}
                            className={cn(
                              'cursor-pointer',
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
                          const fosQuery = `Discuss this figure of speech: ${detectedFigureOfSpeech}`;

                          if (
                            !activeSidePannel.includes('chat') &&
                            (idiomsLang.idiomsMenus[0].id === idiomMenu.id ||
                              idiomsLang.idiomsMenus[1].id === idiomMenu.id)
                          ) {
                            setActiveSidePannel(['chat']);
                            setShowChatroom(true);
                          }

                          if (idiomMenu.id === idiomsLang.idiomsMenus[0].id) {
                            setSearchParams(
                              (prev) => {
                                prev.set('source', 'salina');
                                return prev;
                              },
                              { replace: true },
                            );

                            setTimeout(() => {
                              setShowNotes(false);
                              setDefaultQuery({
                                query: fosQuery,
                                aiSearch: false,
                              });
                            }, 500);

                            return;
                          }

                          if (idiomMenu.id === idiomsLang.idiomsMenus[1].id) {
                            setSearchParams(
                              (prev) => {
                                prev.set('source', 'any');
                                return prev;
                              },
                              { replace: true },
                            );

                            setTimeout(() => {
                              setShowNotes(false);
                              setDefaultQuery({
                                query: fosQuery,
                                aiSearch: true,
                              });
                            }, 500);
                          }
                        }}
                        className={cn(
                          'flex cursor-pointer items-center gap-2',
                          idiomMenu.id === idiomsLang.idiomsMenus[1].id &&
                            isBotTyping &&
                            'pointer-events-none opacity-30',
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
                    'mb-5 ml-5 w-fit min-w-[15rem] max-w-[30rem] rounded-md bg-background-main p-0 shadow-lg',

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
                        <TooltipWrapper content="Close" side="bottom">
                          <Button
                            id="close-button-sentence"
                            className="p-2 hover:bg-hover-icon hover:text-text-paragraph"
                            variant="ghost"
                            icon={<Icon.Close className="w-4" />}
                          />
                        </TooltipWrapper>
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
                          className="py-2"
                          style={{ paddingInline: paddingXandY }}
                        >
                          <div className="mb-2 flex items-center justify-between text-[.8rem]">
                            <p className="text-[1em] font-semibold uppercase">
                              {sentenceLanguage}
                            </p>
                            <p className="rounded-md border border-[#1462EC] bg-[#E6ECFC] px-[.7rem] py-[.1rem] text-[.9em] text-[#1462EC]">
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
                            className="border-l border-stroke-card py-2"
                            style={{ paddingInline: paddingXandY }}
                          >
                            <div className="mb-2 flex items-center justify-between text-[.8rem]">
                              <p className="text-[1em] font-semibold uppercase">
                                {translationTargetLanguage.label}
                              </p>

                              <p
                                className={cn(
                                  'hidden rounded-md border border-[#1462EC] bg-[#E6ECFC] px-[.7rem] py-[.1rem] text-[.9em] text-[#1462EC]',
                                )}
                              >
                                {figure_of_speech_type}
                              </p>
                            </div>

                            <p className="break-words font-medium text-salina-green-500">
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
                            'border-t border-stroke-card bg-home-card pb-2 pt-2',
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
                            className="flex h-full flex-col gap-3 border-l border-t border-stroke-card bg-home-card pt-3"
                            style={{ paddingInline: paddingXandY }}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-[.5rem] rounded-md bg-input-and-foreground-main px-[.4rem] py-[.1rem]">
                                  <span className="aspect-square w-[.45rem] rounded-full bg-salina-green-500" />
                                  <p className="text-[14px] font-bold uppercase">
                                    suggested change
                                  </p>
                                </div>
                              </div>

                              <div className="">
                                <p className="break-words">
                                  {isReprocessCalled && (
                                    <SkeletonComponent
                                      key={`seuggestedChange-skeleton-key-${suggested_correction}`}
                                      height={50}
                                    />
                                  )}
                                  {!isReprocessCalled && suggested_correction}
                                </p>
                              </div>
                            </div>

                            <div
                              className={cn(
                                'mt-auto flex items-center justify-between pb-2',
                                isReprocessCalled &&
                                  'pointer-events-none opacity-30',
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <TooltipWrapper content="Copy" side="top">
                                  <Button
                                    id="copy-button-sentence"
                                    variant="ghost"
                                    className="flex h-5 w-5 items-center justify-center p-0 hover:bg-hover-card"
                                    onClick={() => {
                                      copyText(suggested_correction!);
                                    }}
                                    icon={
                                      <AiOutlineCopy className="text-base text-icon-main" />
                                    }
                                  />
                                </TooltipWrapper>

                                <TooltipWrapper content="Reprocess" side="top">
                                  <Button
                                    disabled={isLoadingApplyAllSuggestionsApi}
                                    id="reload-button-sentence"
                                    variant="ghost"
                                    className="flex h-5 w-5 items-center justify-center p-0 hover:bg-hover-card"
                                    icon={
                                      <Reload className="h-4 w-4 text-icon-main" />
                                    }
                                    onClick={async () => {
                                      setIsReprocessCalled(true);

                                      try {
                                        const sentenceId = isTranslated
                                          ? _id
                                          : sentenceAdded?._id;

                                        if (!sentenceId) return;

                                        await reprocessSuggestedCorrection({
                                          idioms_index: idiomIndex,
                                          language_code:
                                            translationLanguageFromParams!,
                                          model:
                                            getTranslationService(
                                              isWordCountMatch,
                                            ),
                                          sentence_id: sentenceId,
                                          process_id: processIdFromParams!,
                                          version: version || 1,
                                          translated_by:
                                            getTranslationService(
                                              isWordCountMatch,
                                            ),
                                        });
                                        socket.emit(
                                          'join_room',
                                          processIdFromParams!,
                                        );
                                        // setIsReprocessCalled(true);
                                      } catch (error) {
                                        const { message, serverResponse } =
                                          extractServerErrorMessage(error);

                                        toast({
                                          variant: 'destructive',
                                          title: toastLang.error,
                                          description:
                                            message ||
                                            serverResponse ||
                                            errorLang.tryAgain,
                                          duration: 3000,
                                        });
                                      }
                                    }}
                                  />
                                </TooltipWrapper>
                              </div>
                              <DropdownMenuItem
                                disabled={isLoadingApplyAllSuggestionsApi}
                                id="apply-button-sentence"
                                className="cursor-pointer rounded-md bg-[#343434] px-2.5 py-1 text-[.8rem] text-white hover:bg-[#343434]/80 focus:bg-[#343434]/80 focus:text-white"
                                onSelect={(e) => {
                                  if (isTranslated) {
                                    e.preventDefault();
                                  }

                                  let sentenceIdToBeUpdated = _id;

                                  if (sentenceAdded && !isTranslated) {
                                    sentenceIdToBeUpdated = sentenceAdded._id;
                                  }

                                  handleApplyAllSuggestions({
                                    sentence_id: sentenceIdToBeUpdated,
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
    isReprocessCalled,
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
                'relative z-10 ml-1 inline-flex h-[1.2rem] items-center justify-center break-words rounded-[4px] text-transcript',
                !isTranscriptEditing &&
                  'cursor-pointer hover:bg-accent-main hover:text-white',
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
        <span className="w-full break-words text-text-paragraph">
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
          <span className="w-full break-words text-text-paragraph">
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
        className="min-w-0 break-words text-[15px] text-text-paragraph"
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

  if (
    (isTranslated && inProgress) ||
    (is_missing_transcript && reprocess_status === 'processing')
  ) {
    return (
      <div className={cn('h-[100%] space-y-[1rem]')}>
        {Array.from({ length: 1 }).map((_, idx) => {
          return (
            <SkeletonComponent
              key={`learn-skeleton-key-${Math.random() + idx}`}
              height="100%"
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
        <Icon.ArrowLeftTriangle className="w-3 flex-shrink-0" />
      </div>

      <div className="flex flex-col gap-1">
        <p
          className={cn(
            'min-w-0 flex-1 break-words text-text-paragraph',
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

        {is_missing_transcript && reprocess_status === 'processing' && (
          <MissingTranscriptButton
            paragraphData={props}
            missing_transcript_duration={missing_transcript_duration || 0}
          />
        )}

        <div
          className={cn(
            'flex items-center gap-1 text-[10px] text-[#64748b]',
            (isTranscriptEditing || isTranslationsEditing) && 'hidden',
          )}
        >
          {syncing_status === 'synced' && (
            <>
              <IoCloudDoneOutline className="h-4 w-4 text-salina-green-500" />
              <p className="text-xxs text-salina-green-500">Saved to cloud</p>
            </>
          )}
          {syncing_status === 'pending' && (
            <>
              <IoMdSync className="h-4 w-4 animate-pulse" />
              <p className="animate-pulse text-xxs">Saving...</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(SingleSentence);
