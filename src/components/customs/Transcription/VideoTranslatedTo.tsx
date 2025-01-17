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
import { toast } from '@/components/ui/use-toast';
import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import { useReactVirtualizeHelpers } from '@/hooks/useReactVirtualizeHelpers';
import useTranslate from '@/hooks/useTranslate';
import { persistVideoTranslationIDB } from '@/lib/helpers/localforagehelper';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { idiomsLang } from '@/lib/lang/idiomTranscribedLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { useAuthStore } from '@/zustand/stores/authStore';
import { MenuType, useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { motion } from 'framer-motion';
import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { videoPlayerStore } from '@/zustand/stores';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import ApplyAllButton from '../Translate/ApplyAllButton';
import VideoLanguageDropdown from '../Translate/VideoLanguageDropdown';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import VideoLanguage from './VideoLanguage';
import { SpeakerAssignmentModal } from '../CloseCaption/SpeakerModal';
import ExpandableSearchBar from './ExpandableSearchBar';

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

  const { languageDropdownOpen, setStepIndex } = useOnboardingStore();
  const { user } = useAuthStore();
  const { isTourOpen, setIsTourOpen } = useJoyride();
  const { status } = useVideoStore(['status']);

  const [searchParams, setSearchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');

  const {
    translationTargetLanguage,
    isTranslatingTranscript,
    // showTranslatedCloseCaption,
    // setShowTranslatedData
    translatedProgress,
    hideTranslatedData,
    setHideTranslatedData,
    setTranslatedProgress,
    // setTranslationTargetLanguage,
    // setShowTranslatedCloseCaption,
    setIsTranslatingTranscript,
    parsedCloseCaption,
    setParsedCloseCaption,
    addParsedCloseCaption,
    speakerModalOpen,
    setSpeakerModalOpen,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'showTranslatedCloseCaption',
    'setShowTranslatedData',
    'translatedProgress',
    'hideTranslatedData',
    'setHideTranslatedData',
    'setTranslatedProgress',
    'setTranslationTargetLanguage',
    'setShowTranslatedCloseCaption',
    'setIsTranslatingTranscript',
    'parsedCloseCaption',
    'setParsedCloseCaption',
    'addParsedCloseCaption',
    'speakerModalOpen',
    'setSpeakerModalOpen',
  ]);

  const {
    videoDetails,
    processStatus,
    setSelectedCCToShow,
    selectedCCToShow,
    transcriptDetails,
  } = transcribeStore([
    'videoDetails',
    'processStatus',
    'setSelectedCCToShow',
    'selectedCCToShow',
    'transcriptDetails',
  ]);
  const { showTranslatedSentences, handleLanguageSelect } = useTranslate();
  const { supportedLanguages, setSupportedLanguages } =
    useSupportedLanguageStore();

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { resetReactVirtualized } = useReactVirtualizeHelpers();

  const { getYandexSupportedLanguages } = useYandexCountries();
  const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

  // const handleTranslate = async ({
  //   language,
  //   selectedPlatform,
  // }: {
  //   language: SelectedLanguage;
  //   selectedPlatform?: string;
  //   showTranslated?: boolean;
  // }) => {
  //   const persistedTranslation = await getVideoTranslationsIDB(
  //     processIdFromParams || '',
  //     selectedPlatform || '',
  //     language.value,
  //   );

  //   setShowTranslatedData([]);
  //   setShowTranslatedCloseCaption([]);
  //   setTranslationTargetLanguage(language);
  //   if (persistedTranslation) {
  //     if (setParsedCloseCaption) {
  //       setParsedCloseCaption(persistedTranslation);
  //     }
  //     setHideTranslatedData(false);
  //     setIsTranslatingTranscript(false);
  //     setTranslatedProgress(0);
  //   } else {
  //     setTranslatedProgress(0);
  //     setHideTranslatedData(false);
  //     setIsTranslatingTranscript(true);
  //   }

  //   showTranslatedSentences({
  //     target_translation_iso_code: language.value,
  //   });
  // };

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

  const combinedSupportedLanguage = useMemo(() => {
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

      setIsTranslatingTranscript(true);
      resetReactVirtualized();

      if (parseData.hasOwnProperty('status') && parseData.status === 'done') {
        setIsTranslatingTranscript(false);
        socket.emit('join_room', processIdFromParams!);
        setTranslatedProgress(0);
        if (!isTourOpen && !user?.salina_walkthrough) {
          setStepIndex(2);
          setIsTourOpen(true);
        }

        if (translationLanguage) {
          showTranslatedSentences({
            target_translation_iso_code: translationLanguage!,
          });
        }
        return;
      }

      const removeLastData = parseData.slice(0, parseData.length - 1);

      const lastData = parseData[parseData.length - 1];

      setTranslatedProgress(lastData.percentDoneAsNumber);

      // setParsedCloseCaption([...parsedCloseCaption, ...removeLastData]);
      addParsedCloseCaption(removeLastData);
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
          });
        }
      }

      if (
        parseData.status ===
          'no translations of specified model found - invalid request' ||
        parseData.status ===
          'Something went wrong with the translation process please try again later.'
      ) {
        toast({
          variant: 'destructive',
          title: 'Something went wrong!',
          description: parseData.status,
        });
      }
    });

    return () => {
      socket.off('translate');
      socket.off('Status_translated');
    };
  }, [processIdFromParams, translationLanguage, isTourOpen]);

  useEffect(() => {
    if (!isTranslatingTranscript) {
      if (parsedCloseCaption && parsedCloseCaption.length > 0) {
        if (translationService) {
          const filterCurrentSelectedLanguage =
            combinedSupportedLanguage.filter(
              (lang) => lang.value.toLowerCase() === translationLanguage,
            );
          if (processIdFromParams) {
            persistVideoTranslationIDB(
              processIdFromParams,
              translationService,
              filterCurrentSelectedLanguage[0].value,
              parsedCloseCaption,
            );
          }
        }
      }
    }
  }, [
    parsedCloseCaption,
    isTranslatingTranscript,
    translationService,
    combinedSupportedLanguage,
    processIdFromParams,
  ]);

  useEffect(() => {
    setSupportedLanguages({
      sieve: sieveLanguagesMemo,
      yandex: yandexLanguagesMemo,
    });

    if (
      sieveLanguagesMemo.length === 0 ||
      yandexLanguagesMemo.length === 0 ||
      !(translationLanguage && translationService)
    )
      return;

    const filterCurrentSelectedLanguage = combinedSupportedLanguage.filter(
      (lang) => lang.value.toLowerCase() === translationLanguage,
    );

    const filteredLanguage = {
      label: filterCurrentSelectedLanguage[0].label,
      value: filterCurrentSelectedLanguage[0].value,
    };

    // handleTranslate({
    //   language: filteredLanguage,
    //   selectedPlatform: translationService!,
    // });

    handleLanguageSelect({
      language: filteredLanguage,
      setParsedCloseCaption,
    });
  }, [yandexLanguagesMemo, sieveLanguagesMemo]);

  useEffect(() => {
    if (translationLanguage) {
      const language = combinedSupportedLanguage.find(
        (lang) =>
          lang.value.toLowerCase() === translationLanguage.toLowerCase(),
      );
      if (language) {
        handleLanguageSelect({
          language,
          setParsedCloseCaption,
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
          'grid grid-cols-2 px-0 mr-[6px]',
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
        <DropdownMenu open={isTourOpen ? languageDropdownOpen : undefined}>
          <DropdownMenuTrigger
            disabled={
              isTranslatingTranscript ||
              processStatus?.statusInPercentage !== '' ||
              supportedLanguages.sieve.length === 0 ||
              supportedLanguages.yandex.length === 0 ||
              status !== 'complete'
            }
            className="flex items-center gap-2 focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none"
          >
            <Button
              id="target-language-button-videotranslated"
              className="translate-button bg-background-main text-text-paragraph border-stroke-main hover:bg-hover-main hover:text-text-paragraph"
              variant="outline"
              icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
              childClass="flex-row-reverse"
            >
              {translationTargetLanguage.label && !hideTranslatedData
                ? `${translationTargetLanguage.label}`
                : 'Translate To'}
            </Button>
            {isTranslatingTranscript && !hideTranslatedData && (
              <div className="flex items-center gap-2 whitespace-nowrap">
                <AnimatedLoader className="text-text-paragraph" />
                <span>{translatedProgress} %</span>
              </div>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            id="language-dropdown"
            className="translate-x-4 language-dropdown"
          >
            <VideoLanguageDropdown
              isVideo
              languageOptions={allLanguage}
              setParsedCloseCaption={setParsedCloseCaption}
            />
          </DropdownMenuContent>
        </DropdownMenu>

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
              'flex items-center gap-2 focus-visible:outline-none ml-auto',
              !isInSentenceRoute && 'hidden',
            )}
          >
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
              {selectedMenu}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {idiomsLang.menu.map((itemMenu) => {
              return (
                <DropdownMenuItem
                  id={`${itemMenu.label}-item-translatedTo`}
                  key={`${itemMenu.label}-key-translatedTo`}
                  className={cn(
                    'capitalize cursor-pointer',
                    itemMenu.disable && 'pointer-events-none opacity-50',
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
        </DropdownMenu>

        {status === 'complete' && hideTranslatedData && (
          <div className="flex justify-end w-full">
            <ExpandableSearchBar
              transcript={transcriptDetails}
              type="original"
            />
          </div>
        )}

        {status === 'complete' && hideTranslatedData && (
          <div className="flex justify-end w-fit pr-4">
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

        {hideTranslatedData && (
          <p
            className={cn(
              ' font-medium text-[.9rem] hidden',
              !isInSentenceRoute && 'ml-auto',
            )}
          >
            {videoDetails?.is_youtube_cc ? 'Youtube ' : 'Salina '}
            Transcript
          </p>
        )}

        {!hideTranslatedData &&
          // showTranslatedCloseCaption.length !== 0 &&
          translationTargetLanguage.label && (
            <Button
              className={cn(
                'hover:bg-hover-main',
                !isInSentenceRoute && 'ml-auto',
                isInChapterRoute && 'hidden',
              )}
              id="close-menu-button-videotranslated"
              icon={
                <Icon.Close className="aspect-auto w-[1rem] text-icon-main hover:text-icon-main" />
              }
              variant="ghost"
              onClick={() => {
                resetReactVirtualized();
                setHideTranslatedData(true);
                if (selectedCCToShow === 'translated') {
                  setSelectedCCToShow('transcript');
                }
                setSearchParams(
                  (prevParams) => {
                    prevParams.delete('translationLanguage');
                    prevParams.delete('translationService');
                    return prevParams;
                  },
                  { replace: true },
                );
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

export default VideoTranslatedTo;
