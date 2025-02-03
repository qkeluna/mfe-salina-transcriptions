/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
import Icon from '@/assets/icons/Icon';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/ui/theme-provider';
import { MAX_LANG_PER_COL } from '@/lib/constants';
import { LanguageProps } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useJoyride } from '@/providers/JoyrideProvider';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

// interface Language {
//   label: string;
//   value: string;
//   index: number;
//   firstLetter?: string;
// }

type RenderLanguageProps = {
  index: number;
  firstLetter?: string;
} & LanguageProps;

const RenderColumn: React.FC<{
  languageOptions: LanguageProps[];
  columns: number;
  isVideo?: boolean;
  handleLanguageSelect: (language: LanguageProps) => void;
  isFor?: 'docs' | 'video';
  hasJoyride?: boolean;
}> = ({
  languageOptions,
  handleLanguageSelect,
  columns,
  isVideo,
  isFor,
  hasJoyride = false,
}) => {
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const { videoDetails } = transcribeStore(['videoDetails']);
  const [searchParams, setSearchParams] = useSearchParams();
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const { selectedPlatform, setHideTranslatedData, translatedBy } =
    useTranslatedStore([
      'selectedPlatform',
      'setHideTranslatedData',
      'translatedBy',
    ]);
  const { user } = useAuthStore();

  const [selectedLanguage, setSelectedLanguage] = useState<LanguageProps>();

  // Conditionally use Joyride hooks if hasJoyride is true
  const joyride = hasJoyride
    ? useJoyride()
    : { isTourOpen: false, setIsTourOpen: () => {} };
  const { isTourOpen, setIsTourOpen } = joyride;
  const onboardingStore = hasJoyride
    ? useOnboardingStore()
    : { setLanguageDropdownOpen: () => {} };
  const { setLanguageDropdownOpen } = onboardingStore;

  const { theme } = useTheme();

  const [allTranslatedLanguages, setAllTranslatedLanguages] = useState({});

  const sortedLanguages = languageOptions
    .slice()
    .sort((a, b) => a.label.localeCompare(b.label)) as RenderLanguageProps[];

  const groupedByFirstLetter = sortedLanguages.reduce(
    (result, language) => {
      const firstLetter = language.label.charAt(0).toUpperCase();
      result[firstLetter] = [...(result[firstLetter] || []), language];
      return result;
    },
    {} as Record<string, RenderLanguageProps[]>,
  );

  const columnsArray: RenderLanguageProps[][] = Array.from(
    { length: columns },
    () => [],
  );

  let columnIndex = 0;
  let languagesAdded = 0;

  Object.entries(groupedByFirstLetter).forEach(([firstLetter, group]) => {
    group.forEach((language, index) => {
      const languageWithIndex = {
        ...language,
        firstLetter,
        index,
      } as RenderLanguageProps & { firstLetter: string; index: number };

      columnsArray[columnIndex].push(languageWithIndex);
      languagesAdded++;

      if (languagesAdded === MAX_LANG_PER_COL) {
        languagesAdded = 0;
        columnIndex++;
      }
    });
  });

  const selectedTranslatedOption = useCallback(
    ({ language }: { language: RenderLanguageProps }) => {
      return (
        language.value.toLocaleLowerCase() === translationLanguage &&
        selectedPlatform === translationService
      );
    },
    [translationLanguage, translatedBy.length, selectedPlatform],
  );

  const renderTranslatedLanguage = ({
    language,
  }: {
    language: RenderLanguageProps;
  }) => {
    if (!allTranslatedLanguages) return false;

    if (Object.keys(allTranslatedLanguages).length === 0) return false;

    // if (isVideo) {
    //   const reducer = Object.entries(allTranslatedLanguages!).reduce(
    //     (acc, [key, value]) => {
    //       // Extract keys of the nested object
    //       const nestedKeys = Object.keys(value as { [key: string]: string });

    //       // Assign these keys to the current key in the accumulator object
    //       return { ...acc, [key]: nestedKeys };
    //     },
    //     {},
    //   ) as { [key: string]: [] };

    //   const FilterByModel = reducer[`${selectedPlatform}`] as String[];
    //   // console.log(FilterByModel);
    //   // console.log(language.value);
    //   // console.log(FilterByModel.includes(language.value));

    //   if (!FilterByModel) return undefined;

    //   return FilterByModel.includes(language.value);
    // }

    const translatedLanguageCode = videoDetails?.translations
      .filter((lang: any) => {
        const filteredDataByModel = [...lang.models].includes(
          selectedPlatform!,
        );
        return filteredDataByModel;
      })
      .map((filteredData: any) => filteredData.language)
      .includes(language.value);

    return translatedLanguageCode;
  };

  const getAllTranslations = async () => {
    // const persistedTranslation = await getVideoTranslationsIDB(
    //   processIdFromParams || '',
    //   'all',
    //   'all',
    // );

    // if (persistedTranslation?.translations) {
    //   setAllTranslatedLanguages(persistedTranslation.translations);

    //   return;
    // }

    if (videoDetails?.translations) {
      setAllTranslatedLanguages(videoDetails?.translations);
    }
  };

  useEffect(() => {
    if (isVideo) {
      getAllTranslations();
    }
  }, []);

  if (isFor === 'docs') {
    return columnsArray.map((column, columnIndex) => (
      <div key={columnIndex} className="flex w-full">
        <div className="flex flex-col w-full">
          {column.map((language) => {
            return (
              <div
                id={`${language.value}-item-column`}
                key={language.value}
                className={cn(
                  'px-2 py-1 rounded-lg flex flex-row cursor-pointer text-sm w-[120px] focus:bg-hover-main hover:bg-hover-main',
                  videoDetails?.transcribe_language === language.label &&
                    !makewithairoute &&
                    'opacity-50 pointer-events-none', // disable
                  renderTranslatedLanguage({ language }) &&
                    'bg-background-main focus:bg-background-main',
                  selectedTranslatedOption({ language }) &&
                    'bg-background-main focus:bg-background-main',
                  videoDetails?.transcribe_language === language.label &&
                    makewithairoute &&
                    'bg-background-main focus:bg-background-main',
                )}
                onClick={() => {
                  if (videoDetails?.transcribe_language === language.label) {
                    setHideTranslatedData(true);
                    setSearchParams(
                      (prevParams) => {
                        prevParams.delete('translationLanguage');
                        prevParams.delete('translationService');
                        return prevParams;
                      },
                      { replace: true },
                    );
                  } else {
                    const validateSelectedLanguage = selectedTranslatedOption({
                      language,
                    });

                    if (validateSelectedLanguage) {
                      setHideTranslatedData(false);
                      return;
                    }

                    handleLanguageSelect(language);
                  }
                }} // selectedPlatform
              >
                {language.index === 0 && (
                  <span
                    className={cn(
                      'pr-3 text-text-[#A4A39F] items-center font-bold w-[20px]',
                      theme === 'light' && 'text-[#27286D]',
                    )}
                  >
                    {language.firstLetter}
                  </span>
                )}
                {language.index > 0 && (
                  <span className="pr-3 invisible font-bold w-[20px]">
                    {language.firstLetter}
                  </span>
                )}
                <div className="flex items-center justify-between w-[90px]">
                  <span className="truncate">{language.label}</span>
                  {selectedTranslatedOption({ language }) && (
                    <div className="items-end">
                      <Icon.CheckCircle
                        checkColor="rgb(34 197 94)"
                        className="w-4 text-green-500 ml-2 h-full"
                      />
                    </div>
                  )}
                  {videoDetails?.transcribe_language === language.label && (
                    <div className="items-end">
                      <Icon.Voice
                        className={cn(
                          'size-4 text-[#A4A39F]',
                          theme === 'light' && 'text-[#1B7FFA]',
                        )}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ));
  }

  return columnsArray.map((column, columnIndex) => (
    <div key={columnIndex} className="flex px-1">
      <div className="flex flex-col">
        {column.map((language) => {
          return (
            <DropdownMenuItem
              id={`${language.value}-item-column`}
              key={language.value}
              className={cn(
                'px-2 py-1 rounded-lg flex flex-row cursor-pointer text-sm w-[120px] focus:bg-hover-main',
                selectedLanguage?.value === language.value &&
                  'bg-[#E3FFE7] focus:bg-[#D0FFD7] text-black focus:text-black',

                videoDetails?.transcribe_language === language.label &&
                  !makewithairoute &&
                  'opacity-50 pointer-events-none bg-[#E7F6FF] focus:[#D3EEFD]', // disable
                renderTranslatedLanguage({ language }) &&
                  'bg-[#E3FFE7] focus:bg-[#D0FFD7] text-black focus:text-black',
                selectedTranslatedOption({ language }) &&
                  'bg-[#E3FFE7] focus:bg-[#D0FFD7] text-black focus:text-black',
                videoDetails?.transcribe_language === language.label &&
                  makewithairoute &&
                  'bg-[#E7F6FF] focus:bg-[#D3EEFD] text-black focus:text-black',
              )}
              onSelect={(e) => {
                e.preventDefault();

                if (hasJoyride && isTourOpen && !user?.salina_walkthrough) {
                  setLanguageDropdownOpen(false);
                  setIsTourOpen(false);
                }

                if (videoDetails?.transcribe_language === language.label) {
                  setHideTranslatedData(true);
                  setSearchParams(
                    (prevParams) => {
                      prevParams.delete('translationLanguage');
                      prevParams.delete('translationService');
                      return prevParams;
                    },
                    { replace: true },
                  );
                } else {
                  const validateSelectedLanguage = selectedTranslatedOption({
                    language,
                  });

                  if (validateSelectedLanguage) {
                    setHideTranslatedData(false);
                    return;
                  }

                  setSelectedLanguage(language);
                  handleLanguageSelect(language);
                }
              }}
            >
              {language.index === 0 && (
                <span
                  className={cn(
                    'pr-3 text-[#A4A39F] items-center font-bold w-[20px]',
                    theme === 'light' && 'text-[#27286D]',
                  )}
                >
                  {language.firstLetter}
                </span>
              )}
              {language.index > 0 && (
                <span className="pr-3 invisible font-bold w-[20px]">
                  {language.firstLetter}
                </span>
              )}
              <div className="flex items-center justify-between w-[90px]">
                <span
                  className={cn(
                    'truncate',
                    videoDetails?.transcribe_language === language.label &&
                      theme !== 'light' &&
                      'text-[#A4A39F]',
                  )}
                >
                  {language.label}
                </span>
                {selectedTranslatedOption({ language }) && (
                  <div className="items-end">
                    <Icon.CheckCircle
                      checkColor="rgb(34 197 94)"
                      className="w-4 text-green-500 ml-2 h-full"
                    />
                  </div>
                )}
                {videoDetails?.transcribe_language === language.label && (
                  <div className="items-end">
                    <Icon.Voice
                      className={cn(
                        'size-4 text-[#A4A39F]',
                        theme === 'light' && 'text-[#1B7FFA]',
                      )}
                    />
                  </div>
                )}
              </div>
            </DropdownMenuItem>
          );
        })}
      </div>
    </div>
  ));
};

export default RenderColumn;
