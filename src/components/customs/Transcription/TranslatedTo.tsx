/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { ArrowDownHalfTriangle, Close } from '@/assets/icons';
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
import useTranslate from '@/hooks/useTranslate';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { idiomsLang } from '@/lib/lang/idiomTranscribedLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { MenuType, useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
// import { useMutation } from 'react-query';
// import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import LanguageDropdownButton from '../Translate/LanguageDropdownButton';
import { useWebSocket } from '../Wrappers/WebsocketProvider';

const TranslatedTo = () => {
  const location = useLocation();
  const { socket } = useWebSocket();
  const isMakeWithAi = location.pathname.includes('makewithai');
  const isInSentenceRoute = location.pathname.includes('sentence');
  const isInChapterRoute = location.pathname.includes('chapter');

  const { selectedMenu, setSelectedMenu } = useIdiomsStore([
    'selectedMenu',
    'setSelectedMenu',
  ]);

  const [searchParams] = useSearchParams();

  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');

  const {
    translationTargetLanguage,
    isTranslatingTranscript,
    showTranslatedCloseCaption,
    hideTranslatedData,
    setHideTranslatedData,
    setTranslatedProgress,
    setTranslationTargetLanguage,
    setShowTranslatedCloseCaption,
    setShowTranslatedData,
    setIsTranslatingTranscript,
    setSelectedPlatform,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'showTranslatedCloseCaption',
    'hideTranslatedData',
    'setHideTranslatedData',
    'setTranslatedProgress',
    'setTranslationTargetLanguage',
    'setShowTranslatedCloseCaption',
    'setShowTranslatedData',
    'setIsTranslatingTranscript',
    'setSelectedPlatform',
  ]);

  const { videoDetails, processStatus, setSelectedCCToShow, selectedCCToShow } =
    transcribeStore([
      'videoDetails',
      'processStatus',
      'setSelectedCCToShow',
      'selectedCCToShow',
    ]);
  const { showTranslatedTranscript, showTranslatedSentences } = useTranslate();
  const { supportedLanguages, setSupportedLanguages } =
    useSupportedLanguageStore();

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

  const { getYandexSupportedLanguages } = useYandexCountries();
  const { data: yandexSupportedLanguages } = getYandexSupportedLanguages();

  const handleTranslate = async ({
    language,
  }: {
    language: SelectedLanguage;
    selectedPlatform?: string;
    showTranslated?: boolean;
  }) => {
    // setSelectedLanguage(language);

    // const response = await postTranslate(selectedPlatform, language);
    // let data = response[0];

    // if (!data) {
    //   data = response;
    // }

    setShowTranslatedData([]);
    setShowTranslatedCloseCaption([]);
    setTranslationTargetLanguage(language);
    showTranslatedTranscript({
      target_translation_iso_code: language.value,
    });

    setTranslatedProgress(0);
    setHideTranslatedData(false);
    setIsTranslatingTranscript(true);
  };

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
    socket.emit('join_room', processIdFromParams!);
    socket.on('Status', (data: string) => {
      const parseData = JSON.parse(data);

      if (
        parseData.status === 'translated idiom extraction complete' ||
        parseData.status === 'translated sentences complete'
      ) {
        showTranslatedSentences({
          target_translation_iso_code: translationLanguage!,
        });
      }

      if (
        parseData.status ===
          'invalid request please process raw document first' ||
        parseData.status === 'no translations found- invalid request' ||
        parseData.status === 'Document is not found, aborting task'
      ) {
        toast({
          variant: 'destructive',
          title: 'Something went wrong!',
          description: parseData.status,
        });
      }
    });
  }, [translationLanguage]);

  useEffect(() => {
    setSelectedPlatform(translationService!);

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

    handleTranslate({
      language: filteredLanguage,
      selectedPlatform: translationService!,
    });
  }, [yandexLanguagesMemo, sieveLanguagesMemo]);

  return (
    <div
      className={cn(
        ' flex relative bg-white',
        (isMakeWithAi || isInChapterRoute) && 'hidden',
        translationTargetLanguage.label &&
          !hideTranslatedData &&
          'grid grid-cols-2',
      )}
    >
      <div
        className={cn(
          'relative py-4 px-2 bg-white',
          !hideTranslatedData && 'px-4',
        )}
      >
        <Button
          id="transcribe-language-translatedto"
          variant="outline"
          className="pointer-events-none"
        >
          {videoDetails?.transcribe_language || 'English'}
        </Button>

        {!hideTranslatedData && translationTargetLanguage.label && (
          <p className="absolute top-1/2 right-10 -translate-y-1/2 font-medium text-[.9rem] hidden">
            {videoDetails?.transcribe_word_timestamps ? 'Salina' : 'Youtube '}
            Transcript
          </p>
        )}
      </div>

      <div
        className={cn(
          'flex gap-2 py-4',
          translationTargetLanguage.label &&
            !hideTranslatedData &&
            'bg-background-500 px-4',
        )}
      >
        {/* <DropdownMenu>
          <DropdownMenuTrigger
            disabled={
              isTranslatingTranscript ||
              processStatus?.statusInPercentage !== '' ||
              supportedLanguages.sieve.length === 0 ||
              supportedLanguages.yandex.length === 0
            }
            className={cn(
              'flex items-center gap-2 focus-visible:outline-none',
              // isInSentenceRoute && 'hidden',
            )}
          >
            <Button
              variant="outline"
              icon={<ArrowDownHalfTriangle className="w-4" />}
              childClass="flex-row-reverse"
              disabled={
                isTranslatingTranscript ||
                processStatus?.statusInPercentage !== ''
              }
            >
              {translationTargetLanguage.label && !hideTranslatedData
                ? `${translationTargetLanguage.label}`
                : 'Translate To'}
            </Button>
            {isTranslatingTranscript && !hideTranslatedData && (
              <div className="flex items-center gap-2">
                <AnimatedLoader color="black" />
                <span>{translatedProgress} %</span>
              </div>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="translate-x-4">
           <VideoLanguageDropdown
              languageOptions={allLanguage}
              setParsedCloseCaption={setParsedCloseCaption}
              // handleOpenDropdown={handleOpenDropdown}
            />
          </DropdownMenuContent>
        </DropdownMenu> */}
        <LanguageDropdownButton isFor="video" />
      </div>

      <div
        className={cn(
          'absolute top-1/2 right-5 -translate-y-1/2 flex items-center gap-[.5rem] bg-red-500/0',
          // isInSentenceRoute && 'hidden',
        )}
      >
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            disabled={
              isTranslatingTranscript ||
              processStatus?.statusInPercentage !== '' ||
              supportedLanguages.sieve.length === 0 ||
              supportedLanguages.yandex.length === 0
            }
            className={cn(
              'flex items-center gap-2 focus-visible:outline-none',
              !isInSentenceRoute && 'hidden',
            )}
          >
            <Button
              id="selected-menu-button-translatedto"
              className="capitalize bg-white"
              variant="outline"
              icon={<ArrowDownHalfTriangle className="w-4" />}
              childClass="flex-row-reverse"
              disabled={
                isTranslatingTranscript ||
                processStatus?.statusInPercentage !== ''
              }
            >
              {/* {translationTargetLanguage.label && !hideTranslatedData
                    ? `${translationTargetLanguage.label}`
                    : 'Translate To'} */}
              {selectedMenu}
            </Button>
            {/* {isTranslatingTranscript && !hideTranslatedData && (
                  <div className="flex items-center gap-2">
                    <AnimatedLoader color="black" />
                    <span>{translatedProgress} %</span>
                  </div>
                )} */}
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
                      // handlePostTranscriptAnalyzer();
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

        {hideTranslatedData && (
          <p className=" font-medium text-[.9rem] hidden">
            {videoDetails?.is_youtube_cc ? 'Youtube ' : 'Salina '}
            Transcript
          </p>
        )}

        {!hideTranslatedData &&
          showTranslatedCloseCaption.length !== 0 &&
          translationTargetLanguage.label && (
            <Button
              id="close-menu-button-translatedto"
              icon={<Close className="aspect-auto w-[1rem]" />}
              variant="ghost"
              onClick={() => {
                setHideTranslatedData(true);
                // resetTranslatedLanguage();
                if (selectedCCToShow === 'translated') {
                  setSelectedCCToShow('transcript');
                }
              }}
              className=""
            />
          )}
      </div>
    </div>
  );
};

export default TranslatedTo;
