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
  isInReprocessModal?: boolean;
} & LanguageProps;

const RenderColumn: React.FC<{
  languageOptions: LanguageProps[];
  columns: number;
  isVideo?: boolean;
  handleLanguageSelect: (language: LanguageProps) => void;
  isFor?: 'docs' | 'video';
  hasJoyride?: boolean;
  isInReprocessModal?: boolean;
  onCloseDropdown?: () => void;
}> = ({
  languageOptions,
  handleLanguageSelect,
  columns,
  isVideo,
  isFor,
  hasJoyride = false,
  isInReprocessModal = false,
  onCloseDropdown,
}) => {
  const { pathname } = useLocation();
  const makewithsalina = pathname.includes('makewithai');
  const { videoDetails, setReprocessLanguage } = transcribeStore([
    'videoDetails',
    'setReprocessLanguage',
  ]);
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

  // Calculate languages per column - use MAX_LANG_PER_COL if not in reprocess modal
  const totalLanguages = sortedLanguages.length;
  const languagesPerColumn = isInReprocessModal
    ? Math.ceil(totalLanguages / columns)
    : MAX_LANG_PER_COL;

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

      // Use dynamic languagesPerColumn (which could be MAX_LANG_PER_COL or calculated value)
      if (languagesAdded === languagesPerColumn && columnIndex < columns - 1) {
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

    const translatedLanguageCode = videoDetails?.translations
      // uncomment this to filter by model

      // .filter((lang: any) => {
      //   console.log({ lang });
      //   const filteredDataByModel = [...lang.models].includes(
      //     selectedPlatform!,
      //   );
      //   console.log({ filteredDataByModel });
      //   return filteredDataByModel;
      // })
      .map((filteredData: any) => filteredData.language)
      .includes(language.value);

    return translatedLanguageCode;
  };

  const getAllTranslations = async () => {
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
        <div className="flex w-full flex-col">
          {column.map((language) => {
            return (
              <div
                id={`${language.value}-item-column`}
                key={language.value}
                className={cn(
                  'flex w-[120px] cursor-pointer flex-row rounded-lg px-2 py-1 text-sm hover:bg-hover-main focus:bg-hover-main',
                  videoDetails?.transcribe_language === language.label &&
                    !makewithsalina &&
                    'pointer-events-none opacity-50', // disable
                  renderTranslatedLanguage({ language }) &&
                    'bg-background-main focus:bg-background-main',
                  selectedTranslatedOption({ language }) &&
                    'bg-background-main focus:bg-background-main',
                  videoDetails?.transcribe_language === language.label &&
                    makewithsalina &&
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
                      'text-text-[#A4A39F] w-[20px] items-center pr-3 font-bold',
                      theme === 'light' && 'text-[#27286D]',
                    )}
                  >
                    {language.firstLetter}
                  </span>
                )}
                {language.index > 0 && (
                  <span className="invisible w-[20px] pr-3 font-bold">
                    {language.firstLetter}
                  </span>
                )}
                <div className="flex w-[90px] items-center justify-between">
                  <span className="truncate">{language.label}</span>
                  {selectedTranslatedOption({ language }) && (
                    <div className="items-end">
                      <Icon.CheckCircle
                        checkColor="rgb(34 197 94)"
                        className="ml-2 h-full w-4 text-green-500"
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
      <div
        className={cn(
          'flex flex-col min-[1400px]:gap-1',
          isInReprocessModal && 'gap-[2px]',
        )}
      >
        {column.map((language) => {
          return (
            <DropdownMenuItem
              id={`${language.value}-item-column`}
              key={language.value}
              className={cn(
                'flex w-[120px] cursor-pointer flex-row rounded-lg px-2 py-1 text-xs min-[1400px]:text-sm',

                videoDetails?.transcribe_language === language.label &&
                  !makewithsalina &&
                  'focus:[#F5F5F5] pointer-events-none bg-[#F5F5F5] opacity-50', // disable

                renderTranslatedLanguage({ language }) &&
                  'bg-[#F0FFF2] text-black focus:bg-[#F0FFF2] focus:text-black',

                videoDetails?.transcribe_language === language.label &&
                  makewithsalina &&
                  'bg-[#F5F5F5] text-black focus:bg-[#F5F5F5] focus:text-black',

                selectedTranslatedOption({ language }) &&
                  'bg-[#BEFFC6] text-black focus:bg-[#BEFFC6] focus:text-black',

                selectedLanguage?.value === language.value &&
                  'bg-[#E8F3FF] text-black focus:bg-[#E8F3FF] focus:text-black',
                selectedLanguage?.value === language.value &&
                  theme === 'dark' &&
                  'bg-card-hover text-white focus:bg-card-hover focus:text-white',
              )}
              onSelect={(e) => {
                e.preventDefault();

                if (isInReprocessModal) {
                  setReprocessLanguage(language);
                  onCloseDropdown?.();
                  return;
                }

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
                <span className="w-[20px] items-center pr-3 text-base font-medium text-[#E05044]">
                  {language.firstLetter}
                </span>
              )}
              {language.index > 0 && (
                <span className="invisible w-[20px] pr-3 font-bold">
                  {language.firstLetter}
                </span>
              )}
              <div className="flex w-[90px] items-center justify-between">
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
                      className="ml-2 h-full w-4 text-green-500"
                    />
                  </div>
                )}
                {videoDetails?.transcribe_language === language.label && (
                  <div className="items-end">
                    <Icon.Voice className="size-4 text-[#73AAFF]" />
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
