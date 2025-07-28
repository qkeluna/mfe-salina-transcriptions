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
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { baseQueryKeyVideoDetails } from '@/dataServices/salina/videoServices';
import useMediaQuery from '@/hooks/useMediaQuery';
import useMoveTime from '@/hooks/useMoveTime';
import useNetworkStatus from '@/hooks/useNetworkStatus';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import { useResetTranslation } from '@/hooks/useResetTranslation';
import useTranslate from '@/hooks/useTranslate';
import { persistVideoTranslationIDB } from '@/lib/helpers/localforagehelper';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { TranslatedTranscriptWebsocketData } from '@/lib/typings/IWebsocket';
import { cn, getTranslationService } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { videoPlayerStore } from '@/zustand/stores';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import {
  transcribeStore,
  TranscriptView,
} from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useQueryClient } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { SpeakerAssignmentModal } from '../../CloseCaption/SpeakerModal';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import { useWebSocket } from '../../Wrappers/WebsocketProvider';
import SentencesHeader from '../SentencesHeader';
import VideoTranslateButton from '../VideoTranslateButton';
import VersionHistoryDropdown from './VersionHistoryDropdown';

export type Language = {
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
  const { socket, websocketIsDisconnected } = useWebSocket();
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

  const { setInsideModal, videoCurrentTime } = videoPlayerStore([
    'setInsideModal',
    'videoCurrentTime',
  ]);

  const {
    setStepIndex,
    stepIndex,
    transcriptTypeDropdownOpen,
    setTranscriptTypeDropdownOpen,
  } = useOnboardingStore();
  const { user } = useAuthStore();
  // const { getUserTranslateBySegment } = useTranslateQuery();
  const { isTourOpen, setIsTourOpen } = useJoyride();
  const { status } = useVideoStore(['status']);

  const [searchParams, setSearchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');
  const isOnboarding = searchParams.get('onboarding') === 'true';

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
    addTranslatedData,
    stopTranslation,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'hideTranslatedData',
    'setHideTranslatedData',
    'setTranslatedProgress',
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
    'stopTranslation',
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

  const { jumpTime, videoControls } = useMoveTime();

  const {
    showTranslatedSentences,
    handleLanguageSelect,
    showTranslatedSegments,
    createTranslateForWordMatchCount,
    handleGetTranslationProgress: handleGetTranslationProgressFromHook,
  } = useTranslate();
  const { getTranslationProgress } = userTranslateRequestService();
  const { resetTranslation } = useResetTranslation();
  const { transcriptAnalyzer } = useIdiomServices();

  // const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  // const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  // const { getYandexSupportedLanguages } = useYandexCountries();
  // const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

  const [translatedLanguage, setTranslatedLanguage] = useState<
    SelectedLanguage | undefined
  >(undefined);

  const shouldTruncateHeader = useMediaQuery('(max-width: 1211px)');

  const { isLowConnection } = useNetworkStatus();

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

  // const sieveLanguagesMemo = useMemo(() => {
  //   if (sieveSupportedLanguages && sieveSupportedLanguages.length > 0) {
  //     return Object.entries(sieveSupportedLanguages[0])
  //       .map(([key, value]) => ({
  //         label: toTitleCase(value as string),
  //         value: key,
  //       }))
  //       .sort((a: any, b: any) => {
  //         if (a.label < b.label) return -1;
  //         if (a.label > b.label) return 1;
  //         return 0;
  //       });
  //   }
  //   return [];
  // }, [sieveSupportedLanguages]);

  // const yandexLanguagesMemo = useMemo(() => {
  //   if (yandexSupportedLanguages && yandexSupportedLanguages.length > 0) {
  //     const transformedData = yandexSupportedLanguages
  //       .map((item: any) => ({
  //         label: item.origin_language_name,
  //         value: item.origin_language_code,
  //       }))
  //       .sort((a: SelectedLanguage, b: SelectedLanguage) => {
  //         if (a.label < b.label) return -1;
  //         if (a.label > b.label) return 1;
  //         return 0;
  //       });

  //     return transformedData;
  //   }
  //   return [];
  // }, [yandexSupportedLanguages]);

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
      // ...sieveLanguagesMemo,
      // ...yandexLanguagesMemo,
      ...googleLanguagesMemo,
    ];
    const uniqueLanguages = new Map();

    combined.forEach((language) => {
      uniqueLanguages.set(language.value, language);
    });

    return Array.from(uniqueLanguages.values()).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [allLanguage]);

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

  const isTranslatedSegmentFetched = useRef<boolean>(true);

  const handleGetTranslationProgress = async () => {
    if (!translationLanguage) return;

    const modelUsedPayload = getTranslationService(isWordCountMatch);

    try {
      const response = await getTranslationProgress({
        process_id: processIdFromParams!,
        target_translation_iso_code: translationLanguage,
        model_used: modelUsedPayload,
      });

      const progressPercent = response.data.progress_percent_whole;
      const wholeNumberPercentage = Math.floor(Number(progressPercent));
      setTranslatedProgress(wholeNumberPercentage);

      if (wholeNumberPercentage !== 100) {
        isTranslatedSegmentFetched.current = false;
      }

      if (
        wholeNumberPercentage === 100 &&
        !isTranslatedSegmentFetched.current
      ) {
        isTranslatedSegmentFetched.current = true;
        setIsTranslatingTranscript(false);
        setIsReprocessingTranslation(false);

        const onboardingInProgress = sessionStorage.getItem(
          'onboarding_in_progress',
        );

        // Handle onboarding step progression
        if (
          (onboardingInProgress || isOnboarding) &&
          !user.salina_walkthrough
        ) {
          setIsTourOpen(true);
          setStepIndex(2);

          sessionStorage.removeItem('onboarding_in_progress');
        }

        showTranslatedSegments({
          process_id: processIdFromParams!,
          target_translation_iso_code: translationLanguage!,
          model_used: modelUsedPayload,
          isWordCountMatchPayload: isWordCountMatch,
          fetchApi: true,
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
      }
    } catch (error) {
      isTranslatedSegmentFetched.current = false;
    }
  };

  const getLabelFromPath = (pathname: string): string => {
    const pathSegment = pathname.split('/').pop() || '';

    const matchedLink = transcriptionLang.link.find(
      (item) => pathSegment === item.path,
    );

    return matchedLink?.label || transcriptionLang.link[0].label;
  };

  // const is = useRef(false);

  // const callGetTranslationProgressFromHook = async () => {

  //   if

  //   if (isLowConnection && translationLanguage) {
  //     await handleGetTranslationProgressFromHook({
  //       target_translation_iso_code: translationLanguage,
  //       isMatchWordCountPayload: isWordCountMatch,
  //     });
  //   }
  // };

  useEffect(() => {
    if (translationLanguage && (websocketIsDisconnected || isLowConnection)) {
      // stopTranslation.current = false;
      handleGetTranslationProgressFromHook({
        target_translation_iso_code: translationLanguage,
        isMatchWordCountPayload: isWordCountMatch,
      });
    }
  }, [isLowConnection, websocketIsDisconnected]);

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
    if (!translationLanguage) return;
    socket.on('translate', (data: string) => {
      const parseData = JSON.parse(data) as TranslatedTranscriptWebsocketData;

      resetReactVirtualized();

      if (
        parseData.hasOwnProperty('status') &&
        parseData.status === 'processing'
      ) {
        // if (!isTourOpen && !user?.salina_walkthrough) {
        //   setStepIndex(2);
        //   setIsTourOpen(true);
        // }

        setIsReprocessingChunk(false);
        handleGetTranslationProgress();

        return;
      }

      setIsReprocessingChunk(false);
      handleGetTranslationProgress();

      const { to_reprocess } = parseData.data;

      const words = to_reprocess.sentences.flatMap((item) =>
        item.words.map((word) => ({
          _id: word._id,
          timestamp_text: word.timestamp_text,
          timestamp_start: word.timestamp_start,
          timestamp_end: word.timestamp_end,
        })),
      );

      const reformedTranslatedParagraph = {
        _id: to_reprocess.paragraph_id,
        paragraph_id: to_reprocess.original_paragraph_id,
        timestamp_start: words[0].timestamp_start,
        index_item: to_reprocess.paragraph_idx,
        timestamp_text: words.map((item) => item.timestamp_text).join(' '),
        transcription_segment: to_reprocess.paragraph_idx,
        timestamp_end: words.at(-1)?.timestamp_end || '',
        // segments: reformedData.segments,
        words,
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

      addTranslatedSentencesDetails(sentences);

      addTranslatedData(reformedTranslatedParagraph, (updatedData) => {
        if (isReprocessingChunk) {
          persistVideoTranslationIDB(
            processIdFromParams || '',
            `gpt-${getTranslationService(isWordCountMatch)}`,
            translationLanguage!,
            updatedData,
          );
        }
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
            description: parseData.details,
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

          if (parseData.details !== 'idiom extraction complete') {
            setTranslatedSentencesDetails([]);
            showTranslatedSentences({
              target_translation_iso_code: translationLanguage!,
              isWordCountMatchPayload: isWordCountMatch,
              refetchApi: true,
            });
          }
        });
      }

      if (parseData.status === 'error') {
        if (errorDetails.includes(parseData.details)) {
          // handleRemoveTranslationUI();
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
  // console.log('isTourOpen', isTourOpen);
  // console.log('user.salina_walkthrough', user.salina_walkthrough);
  // useEffect(() => {
  //   setSupportedLanguages({
  //     sieve: sieveLanguagesMemo,
  //     yandex: yandexLanguagesMemo,
  //   });
  // }, [yandexLanguagesMemo, sieveLanguagesMemo]);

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

        // if (!asd.current) {
        //   asd.current = true;
        //   handleGetTranslationProgressFromHook({
        //     target_translation_iso_code: translationLanguage,
        //     isMatchWordCountPayload: isWordCountMatch,
        //     // fetchApi: true,
        //   });
        // }
      }
    }
  }, [translationLanguage, language]);

  useEffect(() => {
    if (translationLanguage) {
      handleGetTranslationProgress();
      // isTranslatedSegmentFetched.current = false;
    }
  }, [translationLanguage, isWordCountMatch]);

  useEffect(() => {
    if (translatedLanguage) {
      setTranslationTargetLanguage(translatedLanguage);
    }
  }, [translatedLanguage, isTranslatingTranscript]);

  return (
    <div
      className={cn(
        'flex relative items-center text-text-paragraph px-4',
        isMakeWithAi && 'hidden',
        translationTargetLanguage.label &&
          !hideTranslatedData &&
          'grid grid-cols-2 px-0 mr-[6px]',
        isInChapterRoute && 'flex-1 border-b-0',
        isInChapterRoute && hideTranslatedData && 'grid grid-cols-2 px-0',
      )}
    >
      <div
        className={cn(
          'relative px-2 py-1 bg-input-and-foreground-main flex gap-2',
          !hideTranslatedData && 'px-4',
          isInChapterRoute && 'invisible',
          (isTranscriptEditing || isTranslationsEditing) &&
            'pointer-events-none',
        )}
      >
        <DropdownMenu
          open={isTourOpen ? transcriptTypeDropdownOpen : undefined}
        >
          <DropdownMenuTrigger className="hidden">
            <Button
              id="transcript-type-dropdown-button"
              className="transcript-type-dropdown-button capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph"
              variant="outline"
              icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
              childClass="flex-row-reverse"
            >
              <p>{getLabelFromPath(location.pathname)}</p>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            id="transcript-type-dropdown-content"
            className="transcript-type-dropdown-content"
          >
            {transcriptionLang.link.map((itemMenu) => {
              return (
                <DropdownMenuItem
                  id={`${itemMenu.path}-view`}
                  key={`${itemMenu.path}-view`}
                  className={`${itemMenu.path}-view capitalize cursor-pointer`}
                  onClick={() => {
                    setSelectedTranscriptView(itemMenu.label as TranscriptView);
                    navigate(`${itemMenu.path}${search}`);

                    if (isTourOpen && stepIndex === 2) {
                      setTranscriptTypeDropdownOpen(false);
                      setStepIndex(3);
                    }

                    if (isTourOpen && stepIndex === 4) {
                      setTranscriptTypeDropdownOpen(false);
                      setStepIndex(5);
                    }

                    if (isTourOpen && stepIndex === 6) {
                      setTranscriptTypeDropdownOpen(false);
                      setStepIndex(7);
                    }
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
              isTranscriptEditing={isTranscriptEditing}
              isTranslationsEditing={isTranslationsEditing}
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
              <div className="ml-auto hidden">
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
          'flex gap-2 py-1 items-center flex-1',

          translationTargetLanguage.label &&
            !hideTranslatedData &&
            'bg-background-translated px-4',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            isInChapterRoute &&
            'bg-transparent px-0 ml-[3px] pl-6 border-l border-stroke-card',
          (isTranscriptEditing || isTranslationsEditing) &&
            'pointer-events-none',
          shouldTruncateHeader && !hideTranslatedData && 'gap-0',
          isInChapterRoute &&
            hideTranslatedData &&
            'pl-6 border-l border-stroke-card',
        )}
      >
        <div className="hidden">
          <VideoTranslateButton
            combinedSupportedLanguage={combinedSupportedLanguage}
          />
        </div>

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
          hidden
          processId={processIdFromParams || ''}
          isTranscribing={
            status !== 'complete' && !translationTargetLanguage.label
          }
          state={hideTranslatedData ? 'original' : 'translated'}
          isTranslatingTranscript={isTranslatingTranscript}
          isTranscriptEditing={isTranscriptEditing}
          isTranslationsEditing={isTranslationsEditing}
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
                className={cn(
                  'cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2 flex items-center',
                  'hidden',
                )}
                onClick={() => {
                  setIsTranscriptEditing(true);
                }}
              />
            </TooltipWrapper>

            <div className="hidden">
              <SentencesHeader
                processIdFromParams={processIdFromParams}
                isTranslatingTranscript={isTranslatingTranscript}
                hideTranslatedData={hideTranslatedData}
              />
            </div>

            <HoverCard>
              <HoverCardTrigger asChild>
                <div>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSpeakerModalOpen(true);
                      setInsideModal(true);
                    }}
                    disabled={!isDataLoadingComplete || isTranscriptEditing}
                    className="font-medium text-sm r-0 select-none bg-[#343434] hover:bg-[#343434]/80 hidden"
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
                  stopTranslation.current = true;
                  socket.off('translate');
                  resetReactVirtualized();
                  handleRemoveTranslationUI();
                  setIsTranslatingTranscript(false);
                  setIsReprocessingChunk(false);
                  resetTranslation();
                  if (selectedCCToShow === 'translated') {
                    setSelectedCCToShow('transcript');
                  }

                  const newTime = videoCurrentTime - 0.1;

                  jumpTime({
                    time: Math.max(0, newTime),
                  });

                  videoControls({
                    play: true,
                    mute: true,
                  });

                  videoControls({
                    play: false,
                    mute: false,
                  });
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
