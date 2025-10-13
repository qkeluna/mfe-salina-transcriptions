import Icon from '@/assets/icons/Icon';
import { Combobox, ComboboxOption } from '@/components/ui/combobox';
import { allLanguage } from '@/lib/static/languages/Languages';
import { LanguageProps } from '@/lib/typings/ISelectedLanguage';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useMemo, useState } from 'react';

interface MissingGapDetails {
  timestamp_start: string;
  timestamp_end: string;
  missing_transcript_duration: number;
}

interface LanguageComboboxProps {
  missingGapDetails?: MissingGapDetails;
}

const LanguageCombobox = ({ missingGapDetails }: LanguageComboboxProps) => {
  const {
    videoDetails,
    setReprocessLanguage,
    reprocessLanguage,
    setCurrentLanguageValue,
    currentLanguageValue,
  } = transcribeStore([
    'videoDetails',
    'setReprocessLanguage',
    'reprocessLanguage',
    'setCurrentLanguageValue',
    'currentLanguageValue',
  ]);

  const [selectedLanguage, setSelectedLanguage] = useState<string>('');

  const languageOptions: ComboboxOption[] = useMemo(() => {
    return allLanguage
      .map((lang) => ({
        label: lang.label,
        value: lang.value,
        disabled: false,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, []);

  // Find current language value based on label
  const currentLanguageValueComputed = useMemo(() => {
    const currentLang =
      reprocessLanguage.label || videoDetails?.transcribe_language || 'English';
    const foundLang = languageOptions.find(
      (lang) => lang.label === currentLang,
    );
    return foundLang?.value || 'en';
  }, [reprocessLanguage, videoDetails?.transcribe_language, languageOptions]);

  // Handle language change event
  const handleLanguageChange = (value: string) => {
    setSelectedLanguage(value);
    const selectedLang = languageOptions.find((lang) => lang.value === value);
    if (selectedLang) {
      setReprocessLanguage(selectedLang as LanguageProps);
      setCurrentLanguageValue(value);
    }
  };

  useEffect(() => {
    if (currentLanguageValueComputed && !currentLanguageValue) {
      setCurrentLanguageValue(currentLanguageValueComputed);
    }
  }, [
    currentLanguageValueComputed,
    currentLanguageValue,
    setCurrentLanguageValue,
  ]);

  const detectedLanguage =
    videoDetails?.transcribe_language === 'Global English'
      ? 'English'
      : videoDetails?.transcribe_language;

  return (
    <div className="flex w-full flex-col justify-start gap-2 text-text-paragraph">
      <div className="flex w-full justify-between">
        <p className="text-sm font-medium">Language</p>
        {missingGapDetails && (
          <p className="text-xs text-placeholder-dark">
            {missingGapDetails.timestamp_start} -{' '}
            {missingGapDetails.timestamp_end}
            {missingGapDetails.missing_transcript_duration !== 0 && (
              <span className="ml-1 text-xs text-placeholder-dark">
                ({missingGapDetails.missing_transcript_duration.toFixed(5)}
                s)
              </span>
            )}
          </p>
        )}
      </div>

      <Combobox
        options={languageOptions}
        value={selectedLanguage || currentLanguageValueComputed}
        onValueChange={handleLanguageChange}
        placeholder={
          reprocessLanguage.label ||
          videoDetails?.transcribe_language ||
          'English'
        }
        searchPlaceholder="Search languages..."
        emptyMessage="No language found."
        className="w-full"
      />

      <div className="mt-2 flex items-center gap-4">
        <div className="flex gap-1 rounded-md border border-[#1462EC] bg-[#1462EC]/10 px-2 py-1 text-[#1462EC]">
          <Icon.MagicWand className="size-4" />
          <p className="text-xs font-medium">
            Auto-detected: {detectedLanguage || 'English'}
          </p>
        </div>
        <p className="text-xs text-placeholder-dark">
          Based on transcript analysis
        </p>
      </div>
    </div>
  );
};

export default LanguageCombobox;
