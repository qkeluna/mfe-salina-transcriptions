/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-plusplus */
/* eslint-disable no-prototype-builtins */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { toast } from '@/components/ui/use-toast';
import getFileLinksService from '@/dataServices/salina/getFileLink';
import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { baseQueryKeyVideoDetails } from '@/dataServices/salina/videoServices';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useResetTranslation } from '@/hooks/useResetTranslation';
import useTranslate from '@/hooks/useTranslate';
import { persistVideoTranslationIDB } from '@/lib/helpers/localforagehelper';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { TranslatedTranscriptWebsocketData } from '@/lib/typings/IWebsocket';
import { cn, getTranslationService } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { videoPlayerStore } from '@/zustand/stores';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import {
  transcribeStore,
  TranscriptView,
} from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { memo, useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useQueryClient } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { SpeakerAssignmentModal } from '../../CloseCaption/SpeakerModal';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import { useWebSocket } from '../../Wrappers/WebsocketProvider';
import SentencesHeader from '../SentencesHeader';
import VideoTranslateButton from '../VideoTranslateButton';
import VersionHistoryDropdown from './VersionHistoryDropdown';

type Language = {
  label: string;
  value: string;
};

/**
 * Renders the translated video captions and manages the translation state.
 *
 * @param {IProgressiveTranslation[]} [props.parsedCloseCaption] - The parsed close caption data.
 * @param {React.Dispatch<React.SetStateAction<IProgressiveTranslation[]>>} [props.setParsedCloseCaption] - Function to set parsed close caption data.
 */
const TranslationsHeader = () => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const { search } = useLocation();
  const navigate = useNavigate();
  const { socket } = useWebSocket();
  const isMakeWithAi = location.pathname.includes('makewithsalina');
  const isInChapterRoute = location.pathname.includes('chapter');

  const {
    setProgressiveSentence,
    setTranslatedSentencesDetails,
    addTranslatedSentencesDetails,
  } = useIdiomsStore([
    'setProgressiveSentence',
    'setTranslatedSentencesDetails',
    'addTranslatedSentencesDetails',
  ]);

  const { setInsideModal } = videoPlayerStore(['setInsideModal']);

  // const { setStepIndex } = useOnboardingStore();
  // const { user } = useAuthStore();
  // const { getUserTranslateBySegment } = useTranslateQuery();
  const { isTourOpen } = useJoyride();
  const { status } = useVideoStore(['status']);

  const [searchParams, setSearchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');
  const [isDataLoadingComplete, setIsDataLoadingComplete] = useState(true);
  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

  const { handleGetVttLink } = getFileLinksService();

  const {
    translationTargetLanguage,
    isTranslatingTranscript,
    hideTranslatedData,
    setHideTranslatedData,
    setTranslatedProgress,
    setIsTranslatingTranscript,
    setIsReprocessingChunk,
    speakerModalOpen,
    setSpeakerModalOpen,
    isWordCountMatch,
    setTranslationTargetLanguage,
    isReprocessingChunk,
    isWordCountLoading,
    setIsReprocessingTranslation,
    setShowTranslatedCloseCaption,
    addTranslatedData,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'hideTranslatedData',
    'setHideTranslatedData',
    'setTranslatedProgress',
    'setShowTranslatedCloseCaption',
    'setIsTranslatingTranscript',
    'speakerModalOpen',
    'setSpeakerModalOpen',
    'isWordCountMatch',
    'setIsReprocessingChunk',
    'setTranslationTargetLanguage',
    'isReprocessingChunk',
    'isWordCountLoading',
    'setIsReprocessingTranslation',
    'addTranslatedData',
  ]);

  const {
    setSelectedCCToShow,
    selectedCCToShow,
    setSelectedTranscriptView,
    isTranscriptEditing,
    setIsTranscriptEditing,
    isTranslationsEditing,
    setIsTranslationsEditing,
  } = transcribeStore([
    'setSelectedCCToShow',
    'selectedCCToShow',
    'selectedTranscriptView',
    'setSelectedTranscriptView',
    'isTranscriptEditing',
    'setIsTranscriptEditing',
    'isTranslationsEditing',
    'setIsTranslationsEditing',
  ]);

  const {
    showTranslatedSentences,
    handleLanguageSelect,
    showTranslatedSegments,
    createTranslateForWordMatchCount,
  } = useTranslate();
  const { setSupportedLanguages } = useSupportedLanguageStore();
  const { getTranslationProgress } = userTranslateRequestService();
  const { resetTranslation } = useResetTranslation();
  const { transcriptAnalyzer } = useIdiomServices();

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { getYandexSupportedLanguages } = useYandexCountries();
  const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

  const [translatedLanguage, setTranslatedLanguage] = useState<
    SelectedLanguage | undefined
  >(undefined);

  // Listen for the closecaption-data-complete event
  useEffect(() => {
    const handleCloseCaptionComplete = (event: CustomEvent) => {
      // Check if this is the correct process ID before enabling
      if (event.detail?.id === processIdFromParams) {
        setIsDataLoadingComplete(true);
      }
    };

    document.addEventListener(
      'closecaption-data-complete',
      handleCloseCaptionComplete as EventListener,
    );
    return () => {
      document.removeEventListener(
        'closecaption-data-complete',
        handleCloseCaptionComplete as EventListener,
      );
    };
  }, [processIdFromParams, closeCaptionDetails]);

  const sieveLanguagesMemo = useMemo(() => {
    if (sieveSupportedLanguages && sieveSupportedLanguages.length > 0) {
      return Object.entries(sieveSupportedLanguages[0])
        .map(([key, value]) => ({
          label: toTitleCase(value as string),
          value: key,
        }))
        .sort((a: any, b: any) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        });
    }
    return [];
  }, [sieveSupportedLanguages]);

  const yandexLanguagesMemo = useMemo(() => {
    if (yandexSupportedLanguages && yandexSupportedLanguages.length > 0) {
      const transformedData = yandexSupportedLanguages
        .map((item: any) => ({
          label: item.origin_language_name,
          value: item.origin_language_code,
        }))
        .sort((a: SelectedLanguage, b: SelectedLanguage) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        });

      return transformedData;
    }
    return [];
  }, [yandexSupportedLanguages]);

  const googleLanguagesMemo = useMemo(() => {
    if (allLanguage && allLanguage.length > 0) {
      const transformedData = allLanguage
        .map((item: SelectedLanguage) => ({
          label: item.label,
          value: item.value,
        }))
        .sort((a: SelectedLanguage, b: SelectedLanguage) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        });

      return transformedData;
    }
    return [];
  }, [allLanguage]);

  const combinedSupportedLanguage: Language[] = useMemo(() => {
    const combined = [
      ...sieveLanguagesMemo,
      ...yandexLanguagesMemo,
      ...googleLanguagesMemo,
    ];
    const uniqueLanguages = new Map();

    combined.forEach((language) => {
      uniqueLanguages.set(language.value, language);
    });

    return Array.from(uniqueLanguages.values()).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [sieveLanguagesMemo, yandexLanguagesMemo, allLanguage]);

  // const filterCurrentSelectedLanguage = combinedSupportedLanguage.filter(
  //   (lang) => lang.value.toLowerCase() === translationLanguage,
  // );

  // const filterCurrentSelectedLanguage = useMemo(() => {
  //   return combinedSupportedLanguage.filter(
  //     (lang) => lang.value.toLowerCase() === translationLanguage,
  //   );
  // }, [combinedSupportedLanguage, translationLanguage]);

  const handleRemoveTranslationUI = () => {
    setHideTranslatedData(true);

    setTimeout(() => {
      setSearchParams(
        (prevParams) => {
          prevParams.delete('translationLanguage');
          prevParams.delete('translationService');
          return prevParams;
        },
        { replace: true },
      );
    }, 0);
  };

  const handleGetTranslationProgress = async () => {
    if (!translationLanguage) return;

    const modelUsedPayload = getTranslationService(isWordCountMatch);

    // console.log({showT})

    try {
      const response = await getTranslationProgress({
        process_id: processIdFromParams!,
        target_translation_iso_code: translationLanguage,
        used_model: modelUsedPayload,
      });

      const progressPercent = response.data.progress_percent_whole;
      const wholeNumberPercentage = Math.floor(Number(progressPercent));
      setTranslatedProgress(wholeNumberPercentage);

      if (wholeNumberPercentage === 100) {
        setIsTranslatingTranscript(false);
        setIsReprocessingTranslation(false);
        // setTranslatedProgress(0);

        setShowTranslatedCloseCaption([]);

        showTranslatedSegments({
          process_id: processIdFromParams!,
          target_translation_iso_code: translationLanguage!,
          model_used: modelUsedPayload,
        });

        transcriptAnalyzer({
          process_id: processIdFromParams!,
          type: 'idiom',
          language_code: translationLanguage!,
          model: modelUsedPayload,
        });

        handleGetVttLink({
          process_id: processIdFromParams!,
          ...(translationLanguage && {
            target_language: translationLanguage,
          }),
          ...(modelUsedPayload && {
            translation_model: modelUsedPayload,
          }),
        });

        queryClient.invalidateQueries({
          queryKey: [`${baseQueryKeyVideoDetails}`],
        });

        // if (translationLanguage) {
        //   showTranslatedSentences({
        //     target_translation_iso_code: translationLanguage!,
        //     isWordCountMatchPayload: isWordCountMatch,
        //     callApi: true,
        //   });
        // }
      }
    } catch (error) {
      console.error({ error });
    }
  };

  const getLabelFromPath = (pathname: string): string => {
    const pathSegment = pathname.split('/').pop() || '';

    const matchedLink = transcriptionLang.link.find(
      (item) => pathSegment === item.path,
    );

    return matchedLink?.label || transcriptionLang.link[0].label;
  };

  useEffect(() => {
    socket.on('Sentence', (data: string) => {
      const parseData = JSON.parse(data);

      if (parseData.data) {
        setProgressiveSentence([parseData.data]);
      }
    });

    socket.on('reconnect_attempt', () => {
      toast({
        variant: 'default',
        title: 'Reconnecting',
        description: 'Trying to reconnect to the websocket',
      });
    });

    socket.on('reconnect_failed', () => {
      toast({
        variant: 'default',
        title: 'failed',
        description: 'Reconnecting to the websocket failed',
      });
    });

    return () => {
      socket.off('Sentence');
    };
  }, [processIdFromParams]);

  useEffect(() => {
    socket.on('translate', (data: string) => {
      const parseData = JSON.parse(data) as TranslatedTranscriptWebsocketData;

      resetReactVirtualized();

      // if (
      //   parseData.hasOwnProperty('status') &&
      //   parseData.status === 'processing'
      // ) {
      //   // if (!isTourOpen && !user?.salina_walkthrough) {
      //   //   setStepIndex(2);
      //   //   setIsTourOpen(true);
      //   // }

      //   setIsReprocessingChunk(false);
      //   handleGetTranslationProgress();

      //   return;
      // }

      setIsReprocessingChunk(false);
      handleGetTranslationProgress();

      const { to_reprocess } = parseData.data;

      const reformedData = {
        paragraph_id: to_reprocess.original_paragraph_id,
        text: to_reprocess.paragraph_text,
        language: parseData.data.target_translation_iso_code,
        paragraph_idx: to_reprocess.paragraph_idx,
        _id: to_reprocess.paragraph_id,
        words: to_reprocess.sentences.flatMap((item: any) =>
          item.words.map((word: any) => ({
            _id: word._id,
            timestamp_text: word.timestamp_text,
            timestamp_start: word.timestamp_start,
            timestamp_end: word.timestamp_end,
          })),
        ),

        segments: to_reprocess?.sentences?.map((item: any) => ({
          _id: item.sentence_id,
          segment_idx: item.sentence_idx,
          timestamp_text: item.timestamp_text,
          timestamp_start: item.timestamp_start,
          timestamp_end: item.timestamp_end,
          words: item.words.map((word: any) => ({
            _id: word._id,
            timestamp_text: word.timestamp_text,
            timestamp_start: word.timestamp_start,
            timestamp_end: word.timestamp_end,
          })),
        })),

        sentences: to_reprocess?.sentences?.map((item: any) => ({
          _id: item.sentence_id,
          segment_idx: item.sentence_idx,
          timestamp_text: item.timestamp_text,
          timestamp_start: item.timestamp_start,
          timestamp_end: item.timestamp_end,
          words: item.words.map((word: any) => ({
            _id: word._id,
            timestamp_text: word.timestamp_text,
            timestamp_start: word.timestamp_start,
            timestamp_end: word.timestamp_end,
          })),
        })),
      };

      const words = to_reprocess.sentences.flatMap((item) =>
        item.words.map((word) => ({
          _id: word._id,
          timestamp_text: word.timestamp_text,
          timestamp_start: word.timestamp_start,
          timestamp_end: word.timestamp_end,
        })),
      );

      const reformedTranslatedParagraph = {
        _id: reformedData._id,
        timestamp_start: words[0].timestamp_start,
        index_item: reformedData.paragraph_idx,
        timestamp_text: words.map((item) => item.timestamp_text).join(' '),
        transcription_segment: reformedData.paragraph_idx,
        timestamp_end: words.at(-1)?.timestamp_end || '',
        segments: reformedData.segments,
        words: words,
      };

      const sentences = to_reprocess?.sentences?.map((item) => ({
        _id: item.sentence_id,
        sentence_idx: item.sentence_idx,
        sentence: item.timestamp_text,
        timestamp_start: item.timestamp_start,
        timestamp_end: item.timestamp_end,
        words: item.words.map((word) => ({
          _id: word._id,
          timestamp_text: word.timestamp_text,
          timestamp_start: word.timestamp_start,
          timestamp_end: word.timestamp_end,
        })),
      }));

      console.log({ to_reprocess, reformedTranslatedParagraph, sentences });

      addTranslatedSentencesDetails(sentences);

      addTranslatedData(reformedTranslatedParagraph, (data) => {
        if (isReprocessingChunk) {
          persistVideoTranslationIDB(
            processIdFromParams || '',
            `gpt-${getTranslationService(isWordCountMatch)}`,
            translationLanguage!,
            data,
          );
        }

        console.log({ callBackData: data });
      });
    });

    socket.on('fos_status', (data: string) => {
      const parseData = JSON.parse(data);

      if (!translationLanguage) return;

      const errorDetails = [
        'no translations of specified model found - invalid request',
        'Something went wrong with the translation process please try again later.',
      ];

      const processingDetails = ['querying translate information document'];

      if (parseData.status === 'processing') {
        if (processingDetails.includes(parseData.details)) {
          toast({
            variant: 'default',
            title: 'Figure of speech in process',
            duration: Infinity,
            // description: parseData.status,
          });
        }
      }

      if (parseData.status === 'done') {
        persistVideoTranslationIDB(
          processIdFromParams!,
          `${translationService}-${getTranslationService(isWordCountMatch)}`,
          translationLanguage!,
          [],
          'sentence',
        ).then(() => {
          toast({
            variant: 'default',
            title: 'Figure of speech (Done)',
            duration: 5000,
            description: parseData.details,
          });
          setTranslatedSentencesDetails([]);
          showTranslatedSentences({
            target_translation_iso_code: translationLanguage!,
            isWordCountMatchPayload: isWordCountMatch,
            refetchApi: true,
          });
        });
      }

      if (parseData.status === 'error') {
        if (errorDetails.includes(parseData.details)) {
          handleRemoveTranslationUI();
          toast({
            variant: 'destructive',
            title: parseData.status || 'Something went wrong!',
            description: parseData.status,
          });
        }
      }
    });

    return () => {
      socket.off('translate');
      socket.off('fos_status');
    };
  }, [translationLanguage, isTourOpen, isWordCountMatch, isReprocessingChunk]);

  useEffect(() => {
    setSupportedLanguages({
      sieve: sieveLanguagesMemo,
      yandex: yandexLanguagesMemo,
    });
  }, [yandexLanguagesMemo, sieveLanguagesMemo]);

  const language = useMemo(() => {
    if (!translationLanguage) return undefined;
    return combinedSupportedLanguage.find(
      (lang) => lang.value.toLowerCase() === translationLanguage.toLowerCase(),
    );
  }, [combinedSupportedLanguage, translationLanguage]);

  useEffect(() => {
    if (translationLanguage) {
      if (language) {
        setTranslatedLanguage(language);
        handleLanguageSelect({
          language,
          isWordCountMatchPayload: isWordCountMatch,
        });
      }
    }
  }, [translationLanguage, language]);

  useEffect(() => {
    if (translatedLanguage) {
      setTranslationTargetLanguage(translatedLanguage);
    }
  }, [translatedLanguage]);

  return (
    <div
      className={cn(
        'flex relative bg-input-and-foreground-main items-center text-text-paragraph border-b border-stroke-card px-4',
        isMakeWithAi && 'hidden',
        translationTargetLanguage.label &&
          !hideTranslatedData &&
          !isInChapterRoute &&
          'grid grid-cols-2 px-0 mr-[6px]',
        isInChapterRoute && 'flex-1',
      )}
    >
      <div
        className={cn(
          'relative py-2 px-2 bg-input-and-foreground-main flex gap-2',
          !hideTranslatedData && 'px-4',
          isInChapterRoute && 'hidden',
          (isTranscriptEditing || isTranslationsEditing) &&
            'pointer-events-none',
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button
              id="transcript-type-dropdown-button"
              className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph"
              variant="outline"
              icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
              childClass="flex-row-reverse"
            >
              <p>{getLabelFromPath(location.pathname)}</p>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {transcriptionLang.link.map((itemMenu) => {
              return (
                <DropdownMenuItem
                  id={`${itemMenu.label}-view`}
                  key={`${itemMenu.label}-view`}
                  className="capitalize cursor-pointer"
                  onClick={() => {
                    setSelectedTranscriptView(itemMenu.label as TranscriptView);
                    navigate(`${itemMenu.path}${search}`);
                  }}
                >
                  {itemMenu.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {!hideTranslatedData && (
          <>
            <VersionHistoryDropdown
              processId={processIdFromParams || ''}
              isTranscribing={
                status !== 'complete' && !translationTargetLanguage.label
              }
              state="original"
            />

            <TooltipWrapper side="bottom" content="Edit Transcript">
              <Button
                id="transcript-edit-button"
                icon={
                  <Icon.Edit className="aspect-square text-icon-main cursor-pointer w-5 h-5" />
                }
                variant="ghost"
                className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2"
                onClick={() => {
                  setIsTranscriptEditing(true);
                }}
              />
            </TooltipWrapper>

            {!hideTranslatedData && (
              <div className="ml-auto">
                <SentencesHeader
                  processIdFromParams={processIdFromParams}
                  isTranslatingTranscript={isTranslatingTranscript}
                  hideTranslatedData={hideTranslatedData}
                />
              </div>
            )}
          </>
        )}
      </div>

      <div
        className={cn(
          'flex gap-2 py-2 items-center flex-1',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            'bg-background-translated px-4',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            isInChapterRoute &&
            'bg-transparent px-0',
          (isTranscriptEditing || isTranslationsEditing) &&
            'pointer-events-none',
        )}
      >
        <VideoTranslateButton
          combinedSupportedLanguage={combinedSupportedLanguage}
        />

        {!hideTranslatedData && (
          <TooltipWrapper side="bottom" content="Reprocess">
            <Button
              className="bg-transparent cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2 hover:text-text-paragraph flex items-center"
              size="icon"
              variant="ghost"
              icon={<Icon.Reload className="w-5 h-5" />}
              disabled={
                isTranslatingTranscript ||
                isReprocessingChunk ||
                isWordCountLoading
              }
              onClick={async () => {
                await createTranslateForWordMatchCount({
                  language: translationTargetLanguage,
                  isWordCountMatchPayload: isWordCountMatch,
                  reprocess: true,
                });
              }}
            />
          </TooltipWrapper>
        )}

        <VersionHistoryDropdown
          processId={processIdFromParams || ''}
          isTranscribing={
            status !== 'complete' && !translationTargetLanguage.label
          }
          state={hideTranslatedData ? 'original' : 'translated'}
          isTranslatingTranscript={isTranslatingTranscript}
        />

        {status === 'complete' && hideTranslatedData && (
          <div
            className={cn(
              'flex gap-2 ml-auto w-fit',
              isInChapterRoute && 'hidden',
            )}
          >
            <TooltipWrapper side="bottom" content="Edit Transcript">
              <Button
                id="transcript-edit-button"
                icon={
                  <Icon.Edit className="aspect-square text-icon-main cursor-pointer w-5 h-5" />
                }
                variant="ghost"
                className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2 flex items-center"
                onClick={() => {
                  setIsTranscriptEditing(true);
                }}
              />
            </TooltipWrapper>

            <SentencesHeader
              processIdFromParams={processIdFromParams}
              isTranslatingTranscript={isTranslatingTranscript}
              hideTranslatedData={hideTranslatedData}
            />

            <HoverCard>
              <HoverCardTrigger asChild>
                <div>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSpeakerModalOpen(true);
                      setInsideModal(true);
                    }}
                    disabled={!isDataLoadingComplete}
                    className="font-semibold r-0 select-none"
                  >
                    Detect Speaker
                  </Button>
                </div>
              </HoverCardTrigger>
              {!isDataLoadingComplete && (
                <HoverCardContent
                  side="left"
                  align="center"
                  alignOffset={-6}
                  className="w-fit p-2"
                  style={{
                    opacity: 1,
                    backgroundColor: 'white',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    zIndex: 9999,
                    position: 'relative',
                  }}
                >
                  Waiting for Segments data to load...
                </HoverCardContent>
              )}
            </HoverCard>
            <SpeakerAssignmentModal
              isOpen={speakerModalOpen}
              onClose={() => {
                setSpeakerModalOpen(false);
                setInsideModal(false);
              }}
              processId={processIdFromParams || ''}
            />
          </div>
        )}

        {!hideTranslatedData && translationTargetLanguage.label && (
          <div className="ml-auto flex items-center w-fit gap-2">
            <TooltipWrapper side="bottom" content="Edit Transcript">
              <Button
                id="translate-edit-button"
                icon={
                  <Icon.Edit className="aspect-square text-icon-main cursor-pointer w-5 h-5" />
                }
                variant="ghost"
                className={cn(
                  'cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2 ml-auto flex items-center',
                  isTranslatingTranscript && 'pointer-events-none opacity-50',
                )}
                onClick={() => {
                  setIsTranslationsEditing(true);
                }}
              />
            </TooltipWrapper>

            <TooltipWrapper side="bottom" content="Close">
              <Button
                className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 hover:text-text-paragraph flex items-center"
                id="close-menu-button-videotranslated"
                icon={<FiX size={24} />}
                size="icon"
                variant="ghost"
                onClick={() => {
                  resetReactVirtualized();
                  handleRemoveTranslationUI();
                  setIsTranslatingTranscript(false);
                  setIsReprocessingChunk(false);
                  resetTranslation();
                  if (selectedCCToShow === 'translated') {
                    setSelectedCCToShow('transcript');
                  }
                }}
              />
            </TooltipWrapper>
          </div>
        )}
      </div>

      {status !== 'complete' && !translationTargetLanguage.label && (
        <div className="text-[1.2rem] font-semibold">
          <motion.span>Transcribing</motion.span>
          {[0, 0.3, 0.6].map((delay) => (
            <motion.span
              className="text-[1.5rem]"
              key={`motion-transcribing-animation-${delay}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay }}
            >
              .
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
};

export default memo(TranslationsHeader);
