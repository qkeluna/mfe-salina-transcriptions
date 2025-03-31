/* eslint-disable no-plusplus */
/* eslint-disable no-prototype-builtins */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { toast } from '@/components/ui/use-toast';
import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import useTranslate from '@/hooks/useTranslate';
import { TRANSLATION_SERVICE } from '@/lib/constants';
import { persistVideoTranslationIDB } from '@/lib/helpers/localforagehelper';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn, getTranslationService } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { videoPlayerStore } from '@/zustand/stores';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { memo, useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { baseQueryKeyVideoDetails } from '@/dataServices/salina/videoServices';
import { SpeakerAssignmentModal } from '../CloseCaption/SpeakerModal';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import SentencesHeader from './SentencesHeader';
import VideoLanguage from './VideoLanguage';
import VideoTranslateButton from './VideoTranslateButton';

type Language = {
  label: string;
  value: string;
};

// interface Props {
//   parsedCloseCaption?: IProgressiveTranslation[];
//   setParsedCloseCaption?: (value: IProgressiveTranslation[]) => void;
// }

/**
 * Renders the translated video captions and manages the translation state.
 *
 * @param {IProgressiveTranslation[]} [props.parsedCloseCaption] - The parsed close caption data.
 * @param {React.Dispatch<React.SetStateAction<IProgressiveTranslation[]>>} [props.setParsedCloseCaption] - Function to set parsed close caption data.
 */
const VideoTranslatedTo = () => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const { socket } = useWebSocket();
  const isMakeWithAi = location.pathname.includes('makewithai');
  const isInChapterRoute = location.pathname.includes('chapter');

  const { setProgressiveSentence } = useIdiomsStore(['setProgressiveSentence']);

  const { setInsideModal } = videoPlayerStore(['setInsideModal']);

  const { setStepIndex } = useOnboardingStore();
  const { user } = useAuthStore();
  // const { getUserTranslateBySegment } = useTranslateQuery();
  const { isTourOpen, setIsTourOpen } = useJoyride();
  const { status } = useVideoStore(['status']);

  const [searchParams, setSearchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');
  const [isDataLoadingComplete, setIsDataLoadingComplete] = useState(false);

  const {
    translationTargetLanguage,
    isTranslatingTranscript,
    hideTranslatedData,
    setHideTranslatedData,
    setTranslatedProgress,
    setIsTranslatingTranscript,
    setIsReprocessingChunk,
    parsedCloseCaption,
    addParsedCloseCaption,
    speakerModalOpen,
    setSpeakerModalOpen,
    isWordCountMatch,
    setTranslationTargetLanguage,
    isReprocessingChunk,
    isWordCountLoading,
    setIsWordCountLoading,
    setIsReprocessingTranslation,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'showTranslatedCloseCaption',
    'setShowTranslatedData',
    'hideTranslatedData',
    'setHideTranslatedData',
    'setTranslatedProgress',
    'setShowTranslatedCloseCaption',
    'setIsTranslatingTranscript',
    'parsedCloseCaption',
    'addParsedCloseCaption',
    'speakerModalOpen',
    'setSpeakerModalOpen',
    'isWordCountMatch',
    'setIsReprocessingChunk',
    'showTranslatedData',
    'setTranslationTargetLanguage',
    'isReprocessingChunk',
    'isWordCountLoading',
    'setIsWordCountLoading',
    'setIsReprocessingTranslation',
  ]);

  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

  const { setSelectedCCToShow, selectedCCToShow } = transcribeStore([
    'setSelectedCCToShow',
    'selectedCCToShow',
  ]);

  const {
    showTranslatedSentences,
    handleLanguageSelect,
    createTranslateForWordMatchCount,
  } = useTranslate();
  const { setSupportedLanguages } = useSupportedLanguageStore();
  const { getTranslationProgress } = userTranslateRequestService();

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { getYandexSupportedLanguages } = useYandexCountries();
  const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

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
    console.log(isDataLoadingComplete);
    return () => {
      document.removeEventListener(
        'closecaption-data-complete',
        handleCloseCaptionComplete as EventListener,
      );
    };
  }, [processIdFromParams, closeCaptionDetails]);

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

  const filterCurrentSelectedLanguage = useMemo(() => {
    return combinedSupportedLanguage.filter(
      (lang) => lang.value.toLowerCase() === translationLanguage,
    );
  }, [combinedSupportedLanguage, translationLanguage]);

  const handleRemoveTranslationUI = () => {
    setHideTranslatedData(true);

    setSearchParams(
      (prevParams) => {
        prevParams.delete('translationLanguage');
        prevParams.delete('translationService');
        return prevParams;
      },
      { replace: true },
    );
  };

  const handleGetTranslationProgress = async () => {
    try {
      const response = await getTranslationProgress({
        process_id: processIdFromParams!,
        target_translation_iso_code: translationLanguage!,
        used_model: getTranslationService(isWordCountMatch),
      });

      const progressPercent = response.data.progress_percent_whole;
      const wholeNumberPercentage = Math.floor(Number(progressPercent));
      setTranslatedProgress(wholeNumberPercentage);

      if (wholeNumberPercentage === 100) {
        setIsTranslatingTranscript(false);
        setIsReprocessingTranslation(false);
        setTranslatedProgress(0);

        queryClient.invalidateQueries({
          queryKey: [`${baseQueryKeyVideoDetails}`],
        });

        if (translationLanguage) {
          showTranslatedSentences({
            target_translation_iso_code: translationLanguage!,
            isWordCountMatchPayload: isWordCountMatch,
          });
        }
      }
    } catch (error) {
      console.error({ error });
    }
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

  console.log('processIdFromParams', { processIdFromParams });

  useEffect(() => {
    console.log('translate socket');
    socket.on('translate', (data: string) => {
      const parseData = JSON.parse(data);

      console.log('translate parseData', { parseData });

      if (parseData.hasOwnProperty('status') && parseData.status === 'done') {
        socket.emit('join_room', processIdFromParams!);
        if (!isTourOpen && !user?.salina_walkthrough) {
          setStepIndex(2);
          setIsTourOpen(true);
        }

        setIsReprocessingChunk(false);

        handleGetTranslationProgress();

        console.log('parseData', { parseData });
        console.log('Data', { data });

        return;
      }

      parseData.data.segments.forEach((item: any) => {
        addParsedCloseCaption(item);
      });
    });

    return () => {
      socket.off('translate');
    };
  }, [processIdFromParams, translationLanguage, isTourOpen, isWordCountMatch]);

  // useEffect(() => {
  //   socket.on('translate', (data: string) => {
  //     const parseData = JSON.parse(data);

  //     // as {
  //     //   data?: {
  //     //     transcript_segment_idx?: number;
  //     //     segments: any[];
  //     //     language: string;
  //     //     text: string;
  //     //   };
  //     //   process_type?: string;
  //     //   progress_info?: string;
  //     //   status?: string;
  //     // };

  //     // setIsTranslatingTranscript(true);
  //     // resetReactVirtualized();

  //     if (parseData.hasOwnProperty('status') && parseData.status === 'done') {
  //       // setIsReprocessingChunk(false);
  //       // setIsTranslatingTranscript(false);

  //       socket.emit('join_room', processIdFromParams!);
  //       if (!isTourOpen && !user?.salina_walkthrough) {
  //         setStepIndex(2);
  //         setIsTourOpen(true);
  //       }

  //       setIsReprocessingChunk(false);

  //       handleGetTranslationProgress();

  //       console.log('parseData', { parseData });
  //       console.log('Data', { data });

  //       return;
  //     }

  //     // const removeLastData = parseData.slice(0, parseData.length - 1);

  //     // console.log({ removeLastData });

  //     // const lastData = parseData[parseData.length - 1];

  //     // setTranslatedProgress(parseData.progress_info.percentDoneAsNumber);

  //     parseData.data.segments.forEach((item: any) => {
  //       addParsedCloseCaption(item);
  //     });
  //   });

  //   socket.on('Status_translated', (data: string) => {
  //     const parseData = JSON.parse(data);

  //     if (
  //       parseData.status === 'translated idiom extraction complete' ||
  //       parseData.status === 'translated sentences complete'
  //     ) {
  //       if (translationLanguage) {
  //         showTranslatedSentences({
  //           target_translation_iso_code: translationLanguage!,
  //           isWordCountMatchPayload: isWordCountMatch,
  //         });
  //       }
  //     }

  //     if (
  //       parseData.status ===
  //         'no translations of specified model found - invalid request' ||
  //       parseData.status ===
  //         'Something went wrong with the translation process please try again later.'
  //     ) {
  //       handleRemoveTranslationUI();
  //       toast({
  //         variant: 'destructive',
  //         title: parseData.status || 'Something went wrong!',
  //         description: parseData.status,
  //       });
  //     }
  //   });

  //   return () => {
  //     socket.off('translate');
  //     socket.off('Status_translated');
  //   };
  // }, [processIdFromParams, translationLanguage, isTourOpen, isWordCountMatch]);

  useEffect(() => {
    if (!isTranslatingTranscript) {
      if (parsedCloseCaption && parsedCloseCaption.length > 0) {
        if (translationService) {
          if (processIdFromParams) {
            persistVideoTranslationIDB(
              processIdFromParams,
              `${translationService}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
              // translationService,
              filterCurrentSelectedLanguage[0].value,
              parsedCloseCaption,
            );

            // o1-mini' : 'gpt-4o
          }
        }
      }
    }
  }, [isTranslatingTranscript, parsedCloseCaption]);

  useEffect(() => {
    setSupportedLanguages({
      sieve: sieveLanguagesMemo,
      yandex: yandexLanguagesMemo,
    });
  }, [yandexLanguagesMemo, sieveLanguagesMemo]);

  useEffect(() => {
    if (translationLanguage) {
      const language = combinedSupportedLanguage.find(
        (lang) =>
          lang.value.toLowerCase() === translationLanguage.toLowerCase(),
      );
      if (language) {
        setTranslationTargetLanguage(language);
        handleLanguageSelect({
          language,
          isWordCountMatchPayload: isWordCountMatch,
        });
      }
    }
  }, [translationLanguage, translationService, combinedSupportedLanguage]);

  return (
    <div
      className={cn(
        ' flex relative bg-input-and-foreground-main items-center px-2 text-text-paragraph',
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
          'relative py-4 px-2 bg-input-and-foreground-main flex gap-2',
          !hideTranslatedData && 'px-4',
          isInChapterRoute && 'hidden',
        )}
      >
        <VideoLanguage />
      </div>

      <div
        className={cn(
          'flex gap-2 py-4 items-center flex-1',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            'bg-background-translated px-4',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            isInChapterRoute &&
            'bg-transparent px-0',
        )}
      >
        <VideoTranslateButton
          combinedSupportedLanguage={combinedSupportedLanguage}
        />

        <SentencesHeader
          processIdFromParams={processIdFromParams}
          isTranslatingTranscript={isTranslatingTranscript}
          hideTranslatedData={hideTranslatedData}
          isWordCountLoading={isWordCountLoading}
        />

        {status === 'complete' && hideTranslatedData && (
          <div
            className={cn(
              'flex justify-end w-fit pr-4',
              isInChapterRoute && 'hidden',
            )}
          >
            <Button
              variant="secondary"
              onClick={() => {
                setSpeakerModalOpen(true);
                setInsideModal(true);
              }}
              className="font-semibold r-0 select-none"
              disabled={!isDataLoadingComplete}
            >
              Detect Speaker
            </Button>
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
          <div className="ml-auto flex items-center w-fit">
            <HoverCard>
              <HoverCardTrigger>
                <Button
                  className="hover:bg-transparent hover:text-text-paragraph"
                  size="icon"
                  variant="ghost"
                  icon={<Icon.Reload className="w-4" />}
                  disabled={
                    isTranslatingTranscript ||
                    isReprocessingChunk ||
                    isWordCountLoading
                  }
                  onClick={async () => {
                    setIsWordCountLoading(true);
                    await createTranslateForWordMatchCount({
                      language: translationTargetLanguage,
                      isWordCountMatchPayload: isWordCountMatch,
                      reprocess: true,
                    });

                    setIsWordCountLoading(false);
                  }}
                />
              </HoverCardTrigger>
              <HoverCardContent className="w-fit">Reprocess</HoverCardContent>
            </HoverCard>

            <HoverCard>
              <HoverCardTrigger>
                <Button
                  className={cn(
                    'hover:bg-transparent',
                    // isInSentenceRoute && 'ml-auto',
                    // isInChapterRoute && 'hidden',
                  )}
                  id="close-menu-button-videotranslated"
                  icon={<FiX size={24} />}
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    resetReactVirtualized();
                    handleRemoveTranslationUI();
                    setIsTranslatingTranscript(false);
                    setIsReprocessingChunk(false);
                    if (selectedCCToShow === 'translated') {
                      setSelectedCCToShow('transcript');
                    }
                  }}
                />
              </HoverCardTrigger>
              <HoverCardContent className="w-fit">Close</HoverCardContent>
            </HoverCard>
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

export default memo(VideoTranslatedTo);
