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
  onLanguageSelect?: () => void;
  isInReprocessModal?: boolean;
  onCloseDropdown?: () => void;
}

const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  languageOptions,
  isVideo,
  onLanguageSelect,
  isInReprocessModal,
  onCloseDropdown,
}) => {
  const { supportedLanguages } = useSupportedLanguageStore();

  const [selectedLanguage, setSelectedLanguage] =
    useState<SelectedLanguage | null>(null);

  const { selectedPlatform } = useTranslatedStore(['selectedPlatform']);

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
      default:
        return languageOptions;
    }
  };

  const handleLanguageSelectWrapper = (language: SelectedLanguage) => {
    setSelectedLanguage(language);
    onLanguageSelect?.();
  };

  return (
    <div className="seletTranslationsLanguageDropdown flex flex-col gap-3">
      {/* <div className="flex">
        <TranslateTopNav />
      </div> */}
      <div className="flex w-full p-4">
        <RenderColumn
          isVideo={isVideo}
          languageOptions={renderLanguages(selectedPlatform)}
          // selectedLanguage1={selectedLanguage}
          handleLanguageSelect={handleLanguageSelectWrapper}
          columns={isInReprocessModal ? 10 : calculateColumns()}
          isInReprocessModal={isInReprocessModal}
          onCloseDropdown={onCloseDropdown}
          // handleOpenDropdown={handleOpenDropdown}
        />
      </div>

      {!isInReprocessModal && (
        <TranslateVideoButton language={selectedLanguage} />
      )}
    </div>
  );
};

export default LanguageDropdown;
