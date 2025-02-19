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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';
import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import userTranslateRequestService from '@/dataServices/salina/postTranslate';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import useTranslate from '@/hooks/useTranslate';
import { TRANSLATION_SERVICE } from '@/lib/constants';
import { persistVideoTranslationIDB } from '@/lib/helpers/localforagehelper';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { idiomsLang } from '@/lib/lang/idiomTranscribedLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn, getTranslationService } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { videoPlayerStore } from '@/zustand/stores';
import { useAuthStore } from '@/zustand/stores/authStore';
import { MenuType, useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { memo, useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { SpeakerAssignmentModal } from '../CloseCaption/SpeakerModal';
import ApplyAllButton from '../Translate/ApplyAllButton';
import WordMatchButton from '../Translate/WordMatchButton';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import ExpandableSearchBar from './ExpandableSearchBar';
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
  const location = useLocation();
  const { socket } = useWebSocket();
  const isMakeWithAi = location.pathname.includes('makewithai');
  const isInSentenceRoute = location.pathname.includes('sentence');
  const isInChapterRoute = location.pathname.includes('chapter');

  const {
    selectedMenu,
    setSelectedMenu,
    hasDataSentence,
    setProgressiveSentence,
  } = useIdiomsStore([
    'selectedMenu',
    'setSelectedMenu',
    'hasDataSentence',
    'setProgressiveSentence',
  ]);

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

  const {
    translationTargetLanguage,
    isTranslatingTranscript,
    hideTranslatedData,
    setHideTranslatedData,
    setTranslatedProgress,
    setIsTranslatingTranscript,
    setIsReprocessingChunk,
    parsedCloseCaption,
    setParsedCloseCaption,
    addParsedCloseCaption,
    speakerModalOpen,
    setSpeakerModalOpen,
    isWordCountMatch,
    setTranslationTargetLanguage,
    isReprocessingChunk,
    isWordCountLoading,
    setIsWordCountLoading,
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
    'setParsedCloseCaption',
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
  ]);

  const {
    processStatus,
    setSelectedCCToShow,
    selectedCCToShow,
    transcriptDetails,
  } = transcribeStore([
    'processStatus',
    'setSelectedCCToShow',
    'selectedCCToShow',
    'transcriptDetails',
  ]);
  const {
    showTranslatedSentences,
    handleLanguageSelect,
    createTranslateForWordMatchCount,
  } = useTranslate();
  const { supportedLanguages, setSupportedLanguages } =
    useSupportedLanguageStore();
  const { hideFOSHeader } = useHighlightSearchStore(['hideFOSHeader']);

  const { getTranslationProgress } = userTranslateRequestService();

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { getYandexSupportedLanguages } = useYandexCountries();
  const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

  const displayResponsiveButton =
    hideFOSHeader && !hideTranslatedData && translationTargetLanguage.label;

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

    setSearchParams(
      (prevParams) => {
        prevParams.delete('translationLanguage');
        prevParams.delete('translationService');
        return prevParams;
      },
      { replace: true },
    );
  };

  // const handleGetTranslationTranscriptBySegments = async ({
  //   segment_idx,
  // }: {
  //   segment_idx?: number;
  // } = {}) => {
  //   try {
  //     const response = await getUserTranslateBySegment({
  //       transcribe_id: processIdFromParams!,
  //       target_translation_iso_code: translationLanguage!,
  //       translated_by: 'gpt',
  //       model_used: isWordCountMatch ? 'o1-mini' : 'gpt-4o',
  //       segment_idx,
  //     });

  //     const copyData = [...showTranslatedData];

  //     const data = response.data[0];

  //     const translatedData = data.translated_timestamps[0];

  //     // console.log({ data });

  //     // console.log({
  //     //   segment_idx,
  //     //   isWordCountMatch,
  //     //   data: translatedData,
  //     //   copyData,
  //     // });

  //     // return the original data if empty array
  //     if (!data.translated_timestamps.length) {
  //       throw new Error('No data found');
  //     }

  //     const filteredData = copyData.map((item, index) => {
  //       if (index === segment_idx) {
  //         return {
  //           ...translatedData,
  //         };
  //       }

  //       return item;
  //     });

  //     setShowTranslatedData(filteredData);

  //     showTranslatedClosedCaption({
  //       isWordCountMatchPayload: isWordCountMatch,
  //       language: filterCurrentSelectedLanguage[0],
  //     });
  //   } catch (error) {
  //     const copyData = [...showTranslatedData];
  //     if (typeof segment_idx === 'number') {
  //       const updatedData = copyData.map((item, idx) => {
  //         if (idx === segment_idx) {
  //           return { ...item, is_reprocess: false };
  //         }
  //         return item;
  //       });

  //       setShowTranslatedData(updatedData);
  //     }
  //   }
  // };

  const handleGetTranslationProgress = async () => {
    // setIsReprocessingChunk(false);
    // setIsTranslatingTranscript(false);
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
        setTranslatedProgress(0);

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

  useEffect(() => {
    socket.on('translate', (data: string) => {
      const parseData = JSON.parse(data);
      // as {
      //   data?: {
      //     transcript_segment_idx?: number;
      //     segments: any[];
      //     language: string;
      //     text: string;
      //   };
      //   process_type?: string;
      //   progress_info?: string;
      //   status?: string;
      // };

      // setIsTranslatingTranscript(true);
      resetReactVirtualized();

      // if (
      //   parseData.process_type === 'whole_reprocess' &&
      //   typeof parseData.data.paragraph_idx === 'number'
      // ) {
      //   handleGetTranslationTranscriptBySegments({
      //     segment_idx: parseData.data.paragraph_idx,
      //   });
      //   // if (typeof parseData.data?.transcript_segment_idx === 'number') {
      //   //   // const language = combinedSupportedLanguage.find(
      //   //   //   (lang) =>
      //   //   //     lang.value.toLowerCase() === translationLanguage?.toLowerCase(),
      //   //   // );
      //   //   // handleGetTranslationTranscript({
      //   //   //   language: language!,
      //   //   //   isWordCountMatchPayload: false,
      //   //   // });
      //   // }
      //   return;
      // }

      if (parseData.hasOwnProperty('status') && parseData.status === 'done') {
        // setIsReprocessingChunk(false);
        // setIsTranslatingTranscript(false);

        socket.emit('join_room', processIdFromParams!);
        if (!isTourOpen && !user?.salina_walkthrough) {
          setStepIndex(2);
          setIsTourOpen(true);
        }

        setIsReprocessingChunk(false);

        handleGetTranslationProgress();

        return;
      }

      // const removeLastData = parseData.slice(0, parseData.length - 1);

      // console.log({ removeLastData });

      // const lastData = parseData[parseData.length - 1];

      // setTranslatedProgress(parseData.progress_info.percentDoneAsNumber);

      parseData.data.segments.forEach((item: any) => {
        addParsedCloseCaption(item);
      });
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
  }, [
    parsedCloseCaption,
    translationService,
    combinedSupportedLanguage,
    processIdFromParams,
  ]);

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
          setParsedCloseCaption,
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
        {status === 'complete' && !hideTranslatedData && (
          <ExpandableSearchBar transcript={transcriptDetails} type="original" />
        )}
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

        {status === 'complete' &&
          !hideTranslatedData &&
          !isTranslatingTranscript && (
            <div className="flex justify-end">
              <ExpandableSearchBar
                transcript={transcriptDetails}
                type="translated"
              />
            </div>
          )}

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            asChild
            disabled={
              isTranslatingTranscript ||
              processStatus?.statusInPercentage !== '' ||
              supportedLanguages.sieve.length === 0 ||
              supportedLanguages.yandex.length === 0
            }
            className={cn(
              'flex items-center gap-2 focus-visible:outline-none ', // ml-auto
              !isInSentenceRoute && 'hidden',
            )}
          >
            {displayResponsiveButton ? (
              <Button
                id="selected-menu-button-videotranslated"
                className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph p-3"
                variant="outline"
                icon={<Icon.ThreeVerticalDots className="w-4" />}
                childClass="flex-row-reverse"
                disabled={
                  isTranslatingTranscript ||
                  processStatus?.statusInPercentage !== '' ||
                  !hasDataSentence
                }
              />
            ) : (
              <Button
                id="selected-menu-button-videotranslated"
                className="capitalize bg-background-main hover:bg-hover-main border-stroke-card hover:text-text-paragraph"
                variant="outline"
                icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
                childClass="flex-row-reverse"
                disabled={
                  isTranslatingTranscript ||
                  processStatus?.statusInPercentage !== '' ||
                  !hasDataSentence
                }
              >
                <p
                  className={cn(
                    '',
                    selectedMenu === 'figurative language' && 'truncate w-24',
                    selectedMenu === 'figurative language' &&
                      isWordCountMatch &&
                      'truncate w-14',
                  )}
                >
                  {selectedMenu}
                </p>
              </Button>
            )}
          </DropdownMenuTrigger>
          {displayResponsiveButton ? (
            <DropdownMenuContent>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="capitalize">
                  {selectedMenu}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {idiomsLang.menu.map((itemMenu) => {
                    return (
                      <DropdownMenuItem
                        id={`${itemMenu.label}-item-translatedTo`}
                        key={`${itemMenu.label}-key-translatedTo`}
                        className={cn(
                          'capitalize cursor-pointer',
                          itemMenu.disable && 'pointer-events-none opacity-50',
                          hideFOSHeader &&
                            itemMenu.label === selectedMenu &&
                            'bg-hover-dropdown',
                        )}
                        onClick={() => {
                          setSelectedMenu(itemMenu.label as MenuType);

                          if (itemMenu.label === 'figurative language') {
                            socket.emit('join_room', processIdFromParams!);
                          }
                        }}
                      >
                        {itemMenu.label}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuItem>
                {displayResponsiveButton && <WordMatchButton isInDropdown />}
              </DropdownMenuItem>
            </DropdownMenuContent>
          ) : (
            <DropdownMenuContent>
              {idiomsLang.menu.map((itemMenu) => {
                return (
                  <DropdownMenuItem
                    id={`${itemMenu.label}-item-translatedTo`}
                    key={`${itemMenu.label}-key-translatedTo`}
                    className={cn(
                      'capitalize cursor-pointer',
                      itemMenu.disable && 'pointer-events-none opacity-50',
                      hideFOSHeader &&
                        itemMenu.label === selectedMenu &&
                        'bg-hover-dropdown',
                    )}
                    onClick={() => {
                      setSelectedMenu(itemMenu.label as MenuType);

                      if (itemMenu.label === 'figurative language') {
                        socket.emit('join_room', processIdFromParams!);
                      }
                    }}
                  >
                    {itemMenu.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          )}
        </DropdownMenu>

        {status === 'complete' && hideTranslatedData && (
          <div
            className={cn(
              'flex justify-end w-full',
              isInChapterRoute && 'justify-start',
            )}
          >
            <ExpandableSearchBar
              transcript={transcriptDetails}
              type="original"
            />
          </div>
        )}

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

        {!hideTranslatedData &&
          selectedMenu === 'figurative language' &&
          isInSentenceRoute && <ApplyAllButton />}

        {displayResponsiveButton && isWordCountMatch && (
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

                setParsedCloseCaption,
                isWordCountMatchPayload: isWordCountMatch,
                reprocess: true,
              });

              setIsWordCountLoading(false);
            }}
          />
        )}

        {!hideFOSHeader &&
          !hideTranslatedData &&
          // showTranslatedCloseCaption.length !== 0 &&
          translationTargetLanguage.label && (
            // <div className="ml-auto flex items-center gap-2 w-fit">
            <div className="ml-auto flex items-center gap-2 w-fit">
              <WordMatchButton isInSentenceTranslated={isInSentenceRoute} />
            </div>
          )}

        {!hideTranslatedData && translationTargetLanguage.label && (
          <Button
            className={cn(
              'hover:bg-hover-main ml-auto',
              // !isInSentenceRoute && 'ml-auto',
              // isInChapterRoute && 'hidden',
            )}
            id="close-menu-button-videotranslated"
            icon={
              <Icon.Close className="aspect-auto w-[1rem] text-icon-main hover:text-icon-main" />
            }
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
