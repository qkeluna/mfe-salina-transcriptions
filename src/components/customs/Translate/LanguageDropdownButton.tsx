import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import useTranslate from '@/hooks/useTranslate';
import { toTitleCase } from '@/lib/helpers/toTitleCase';
import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { cn } from '@/lib/utils';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import LanguageDropdown from './LanguageDropdown';

type Props = {
  isFor: 'docs' | 'video';
  isInReprocessModal?: boolean;
};

const LanguageDropdownButton = ({ isFor, isInReprocessModal }: Props) => {
  const [searchParams] = useSearchParams();

  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');
  const location = useLocation();
  const isInDocumentRoute = location.pathname.includes('document');

  const {
    translationTargetLanguage,
    isTranslatingTranscript,
    translatedProgress,
    hideTranslatedData,
    // setHideTranslatedData,
    // setTranslatedProgress,
    // setTranslationTargetLanguage,
    // setShowTranslatedData,
    // setIsTranslatingTranscript,
    setSelectedPlatform,
    isWordCountMatch,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'isTranslatingTranscript',
    'translatedProgress',
    'hideTranslatedData',
    'setHideTranslatedData',
    'setTranslatedProgress',
    'setTranslationTargetLanguage',
    'setShowTranslatedData',
    'setIsTranslatingTranscript',
    'setSelectedPlatform',
    'isWordCountMatch',
  ]);
  const { supportedLanguages, setSupportedLanguages } =
    useSupportedLanguageStore();

  const { handleLanguageSelect } = useTranslate(); // showTranslatedTranscript

  const { processStatus, videoDetails } = transcribeStore([
    'processStatus',
    'videoDetails',
  ]);

  const { getSieveSupportedLanguages } = useSieveSupportedLanguages();
  const { data: sieveSupportedLanguages } = getSieveSupportedLanguages();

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

  const renderLanguage = useMemo(() => {
    if (isInReprocessModal) {
      return videoDetails?.transcribe_language || 'English';
    }
    return translationTargetLanguage.label && !hideTranslatedData
      ? `${translationTargetLanguage.label}`
      : 'Translate To';
  }, [
    isInReprocessModal,
    videoDetails?.transcribe_language,
    translationTargetLanguage.label,
    hideTranslatedData,
  ]);

  useEffect(() => {
    setSelectedPlatform(translationService!);

    setSupportedLanguages({
      sieve: sieveLanguagesMemo,
      yandex: yandexLanguagesMemo,
    });

    if (
      sieveLanguagesMemo.length === 0 ||
      yandexLanguagesMemo.length === 0 ||
      isInDocumentRoute ||
      !(translationLanguage && translationService)
    )
      return;

    const filterCurrentSelectedLanguage = combinedSupportedLanguage.filter(
      (lang) => lang.value.toLowerCase() === translationLanguage,
    );

    const filteredLanguage = {
      label: filterCurrentSelectedLanguage[0]?.label,
      value: filterCurrentSelectedLanguage[0]?.value,
    };

    handleLanguageSelect({
      language: filteredLanguage,
      isWordCountMatchPayload: isWordCountMatch,
    });
  }, [yandexLanguagesMemo, sieveLanguagesMemo]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={
          isTranslatingTranscript ||
          processStatus?.statusInPercentage !== '' ||
          supportedLanguages.sieve.length === 0 ||
          supportedLanguages.yandex.length === 0
        }
        className="flex items-center gap-2 focus-visible:outline-none"
      >
        <Button
          id="target-language-button-dropdown"
          className={cn(
            'border-stroke-card bg-background-main text-text-paragraph hover:bg-hover-main hover:text-text-paragraph',
            isInReprocessModal && 'w-full',
          )}
          variant="outline"
          icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
          childClass={cn(
            'flex-row-reverse',
            isInReprocessModal && 'justify-between',
          )}
          disabled={
            isTranslatingTranscript || processStatus?.statusInPercentage !== ''
          }
        >
          {renderLanguage}
        </Button>
        {isTranslatingTranscript && !hideTranslatedData && (
          <div className="flex items-center gap-2 text-text-paragraph">
            <AnimatedLoader className="text-text-paragraph" />
            <span>{translatedProgress} %</span>
          </div>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="translate-x-4">
        <LanguageDropdown
          languageOptions={allLanguage}
          isFor={isFor}
          // handleOpenDropdown={handleOpenDropdown}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageDropdownButton;
