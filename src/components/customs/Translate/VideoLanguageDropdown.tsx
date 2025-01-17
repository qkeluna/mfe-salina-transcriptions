/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { toast } from '@/components/ui/use-toast';
import { MAX_LANG_PER_COL } from '@/lib/constants';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import React, { useState } from 'react';
import RenderColumn from './RenderColumn';
import TranslateVideoButton from './TranslateVideoButton';

interface LanguageDropdownProps {
  languageOptions: SelectedLanguage[];
  isVideo?: boolean;
}

const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  languageOptions,
  isVideo,
}) => {
  const { supportedLanguages } = useSupportedLanguageStore();

  const [selectedLanguage, setSelectedLanguage] =
    useState<SelectedLanguage | null>(null);

  const { selectedPlatform, setTranslationTargetLanguage } = useTranslatedStore(
    ['selectedPlatform', 'setTranslationTargetLanguage'],
  );

  const calculateColumns = () => {
    const totalLanguages = languageOptions.length;
    const columns = Math.ceil(totalLanguages / MAX_LANG_PER_COL);
    return columns;
  };

  const renderLanguages = (platform: string) => {
    switch (platform) {
      case 'sieve':
        if (supportedLanguages.sieve.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Something went wrong!',
            description: 'error seive languages',
          });
          return [];
        }

        return supportedLanguages.sieve;
        break;
      case 'yandex':
        if (supportedLanguages.yandex.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Something went wrong!',
            description: 'error yandex languages',
          });
          return [];
        }

        return supportedLanguages.yandex;
        break;
      default:
        return languageOptions;
        break;
    }
  };

  const handleLanguageSelectWrapper = (language: SelectedLanguage) => {
    setSelectedLanguage(language);
    setTranslationTargetLanguage(language);
  };

  return (
    <div className="flex flex-col gap-3 p-2 seletTranslationsLanguageDropdown py-[1rem]">
      {/* <div className="flex">
        <TranslateTopNav />
      </div> */}
      <div className="flex w-full">
        <RenderColumn
          isVideo={isVideo}
          languageOptions={renderLanguages(selectedPlatform)}
          // selectedLanguage1={selectedLanguage}
          handleLanguageSelect={handleLanguageSelectWrapper}
          columns={calculateColumns()}
          // handleOpenDropdown={handleOpenDropdown}
        />
      </div>

      <TranslateVideoButton language={selectedLanguage} />
    </div>
  );
};

export default LanguageDropdown;
