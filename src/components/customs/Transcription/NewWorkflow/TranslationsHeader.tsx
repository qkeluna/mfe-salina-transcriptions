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
import {
  transcribeStore,
  TranscriptView,
} from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { memo, useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { baseQueryKeyVideoDetails } from '@/dataServices/salina/videoServices';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { transcriptionLang } from '@/lib/lang/transcriptionLang';
import { useTranslateService } from '@/dataServices/salina/translateService';
import { useResetTranslation } from '@/hooks/useResetTranslation';
import { useWebSocket } from '../../Wrappers/WebsocketProvider';
import VideoTranslateButton from '../VideoTranslateButton';
import { SpeakerAssignmentModal } from '../../CloseCaption/SpeakerModal';
import VersionHistoryContent from './VersionHistoryContent';
import SentencesHeader from '../SentencesHeader';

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

  const { setProgressiveSentence } = useIdiomsStore(['setProgressiveSentence']);

  const { setInsideModal } = videoPlayerStore(['setInsideModal']);

  const { createWordTranslation } = useTranslateService();

  const { setStepIndex } = useOnboardingStore();
  const { user } = useAuthStore();
  // const { getUserTranslateBySegment } = useTranslateQuery();
  const { isTourOpen, setIsTourOpen } = useJoyride();
  const { status } = useVideoStore(['status']);

  const [searchParams, setSearchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');
  const [isDataLoadingComplete, setIsDataLoadingComplete] = useState(true);
  const { closeCaptionDetails } = transcribeStore(['closeCaptionDetails']);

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
    // setIsWordCountLoading,
    setIsReprocessingTranslation,
    addParsedTranslatedParagraphs,
    showTranslatedData,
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
    'addParsedTranslatedParagraphs',
  ]);

  const {
    setSelectedCCToShow,
    selectedCCToShow,
    setSelectedTranscriptView,
    isTranscriptEditing,
    setIsTranscriptEditing,
    isTranslationsEditing,
    setIsTranslationsEditing,
    versionHistory,
  } = transcribeStore([
    'setSelectedCCToShow',
    'selectedCCToShow',
    'selectedTranscriptView',
    'setSelectedTranscriptView',
    'isTranscriptEditing',
    'setIsTranscriptEditing',
    'isTranslationsEditing',
    'setIsTranslationsEditing',
    'versionHistory',
  ]);

  const {
    showTranslatedSentences,
    handleLanguageSelect,
    createTranslateForWordMatchCount,
  } = useTranslate();
  const { setSupportedLanguages } = useSupportedLanguageStore();
  const { getTranslationProgress } = userTranslateRequestService();
  const { resetTranslation } = useResetTranslation();

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { getYandexSupportedLanguages } = useYandexCountries();
  const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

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

  const filterCurrentSelectedLanguage = useMemo(() => {
    return combinedSupportedLanguage.filter(
      (lang) => lang.value.toLowerCase() === translationLanguage,
    );
  }, [combinedSupportedLanguage, translationLanguage]);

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

        await createWordTranslation({
          transcribe_id: processIdFromParams!,
          translate_by: isWordCountMatch
            ? TRANSLATION_SERVICE.O1MINI
            : TRANSLATION_SERVICE.GPT4O,
          language: translationLanguage!,
          // user_id: '66d2ac610adf734f5259e75c',
        });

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
      const parseData = JSON.parse(data);

      resetReactVirtualized();

      if (parseData.hasOwnProperty('status') && parseData.status === 'done') {
        socket.emit('join_room', processIdFromParams!);
        if (!isTourOpen && !user?.salina_walkthrough) {
          setStepIndex(2);
          setIsTourOpen(true);
        }

        setIsReprocessingChunk(false);

        handleGetTranslationProgress();

        return;
      }

      // console.log({ translation: parseData });

      addParsedTranslatedParagraphs(parseData.data);

      // parseData.data.segments.forEach((item: any) => {
      //   addParsedCloseCaption(item);
      // });
    });

    socket.on('Status_translated', (data: string) => {
      const parseData = JSON.parse(data);

      if (
        parseData.status === 'translated idiom extraction complete' ||
        parseData.status === 'translated sentences complete'
      ) {
        if (translationLanguage) {
          showTranslatedSentences({
            target_translation_iso_code: translationLanguage!,
            isWordCountMatchPayload: isWordCountMatch,
          });
        }
      }

      if (
        parseData.status ===
          'no translations of specified model found - invalid request' ||
        parseData.status ===
          'Something went wrong with the translation process please try again later.'
      ) {
        handleRemoveTranslationUI();
        toast({
          variant: 'destructive',
          title: parseData.status || 'Something went wrong!',
          description: parseData.status,
        });
      }
    });

    return () => {
      socket.off('translate');
      socket.off('Status_translated');
    };
  }, [processIdFromParams, translationLanguage, isTourOpen, isWordCountMatch]);

  useEffect(() => {
    if (!isTranslatingTranscript) {
      if (translationService) {
        if (showTranslatedData && showTranslatedData.length > 0) {
          if (processIdFromParams) {
            persistVideoTranslationIDB(
              processIdFromParams,
              `${translationService}-${isWordCountMatch ? TRANSLATION_SERVICE.O1MINI : TRANSLATION_SERVICE.GPT4O}`,
              // translationService,
              filterCurrentSelectedLanguage[0].value,
              showTranslatedData,
            );

            // o1-mini' : 'gpt-4o
          }
        }
      }
    }
  }, [isTranslatingTranscript, showTranslatedData]);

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
  }, [translationLanguage, translationService]);

  // console.log(versionHistory);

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
            <HoverCard>
              <HoverCardTrigger className="flex items-center">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    id="version-history-original-button"
                    className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 p-2 "
                  >
                    <Icon.History className="text-icon-main w-5 h-5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="right"
                    align="start"
                    alignOffset={-6}
                  >
                    {versionHistory.map((item, index) => {
                      return (
                        <DropdownMenuItem
                          className={cn(
                            'flex flex-col',
                            index !== versionHistory.length - 1 &&
                              'border-b border-stroke-card ',
                            index === versionHistory.length - 1 &&
                              'border-t border-stroke-card',
                          )}
                        >
                          <VersionHistoryContent item={item} />
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </HoverCardTrigger>
              <HoverCardContent className="w-fit">History</HoverCardContent>
            </HoverCard>

            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger className="flex items-center">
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
              </HoverCardTrigger>
              <HoverCardContent className="w-fit">
                Edit Transcript
              </HoverCardContent>
            </HoverCard>

            {!hideTranslatedData && (
              <div className="ml-auto">
                <SentencesHeader
                  processIdFromParams={processIdFromParams}
                  isTranslatingTranscript={isTranslatingTranscript}
                  hideTranslatedData={hideTranslatedData}
                  isWordCountLoading={isWordCountLoading}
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
          <HoverCard openDelay={1} closeDelay={1}>
            <HoverCardTrigger>
              <Button
                className="bg-transparent cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2 hover:text-text-paragraph"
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
            </HoverCardTrigger>
            <HoverCardContent className="w-fit">Reprocess</HoverCardContent>
          </HoverCard>
        )}

        <HoverCard openDelay={1} closeDelay={1}>
          <HoverCardTrigger className="flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                id="version-history-original-button"
                className={cn(
                  'cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 p-2',
                  !hideTranslatedData && 'pointer-events-none opacity-50', // temporary
                )}
              >
                <Icon.History className="text-icon-main w-5 h-5" />
              </DropdownMenuTrigger>
              {versionHistory && (
                <DropdownMenuContent
                  side="right"
                  align="start"
                  alignOffset={-6}
                >
                  {versionHistory.map((item, index) => {
                    return (
                      <DropdownMenuItem
                        className={cn(
                          'flex flex-col',
                          index !== versionHistory.length - 1 &&
                            'border-b border-stroke-card ',
                          index === versionHistory.length - 1 &&
                            'border-t border-stroke-card',
                        )}
                      >
                        <VersionHistoryContent item={item} />
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              )}
            </DropdownMenu>
          </HoverCardTrigger>
          <HoverCardContent className="w-fit">History</HoverCardContent>
        </HoverCard>

        {status === 'complete' && hideTranslatedData && (
          <div
            className={cn(
              'flex gap-2 ml-auto w-fit',
              isInChapterRoute && 'hidden',
            )}
          >
            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger className="flex items-center">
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
              </HoverCardTrigger>
              <HoverCardContent className="w-fit">
                Edit Transcript
              </HoverCardContent>
            </HoverCard>

            <SentencesHeader
              processIdFromParams={processIdFromParams}
              isTranslatingTranscript={isTranslatingTranscript}
              hideTranslatedData={hideTranslatedData}
              isWordCountLoading={isWordCountLoading}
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
            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger>
                <Button
                  id="translate-edit-button"
                  icon={
                    <Icon.Edit className="aspect-square text-icon-main cursor-pointer w-5 h-5" />
                  }
                  variant="ghost"
                  className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2 ml-auto"
                  onClick={() => {
                    setIsTranslationsEditing(true);
                  }}
                />
              </HoverCardTrigger>
              <HoverCardContent className="w-fit">
                Edit Transcript
              </HoverCardContent>
            </HoverCard>

            <HoverCard openDelay={1} closeDelay={1}>
              <HoverCardTrigger>
                <Button
                  className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 hover:text-text-paragraph"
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

export default memo(TranslationsHeader);
