/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { toast } from '@/components/ui/use-toast';
import { MAX_LANG_PER_COL } from '@/lib/constants';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import React from 'react';
// import { useSieveSupportedLanguages } from '@/dataServices/salina/getSieveCountries';
// import { toTitleCase } from '@/lib/helpers/toTitleCase';
// import { useYandexCountries } from '@/dataServices/salina/getYandexCountries';
import useTranslate from '@/hooks/useTranslate';
import {
  extractServerErrorMessage,
  // getTotalPercentage,
} from '@/lib/helpers/stringHelpers';
import { useIdiomsStore } from '@/zustand/stores/idiomsStore';
import { useSupportedLanguageStore } from '@/zustand/stores/languageStore';
import { languageOptionsDocs } from '@/lib/static/languages/Languages';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';
// import { useAuthStore } from '@/zustand/stores/authStore';
// import { useTranslateQuery } from '@/dataServices/salina/getTranslateQuery';
import { useAuthStore } from '@/zustand/stores/authStore';
import RenderColumn from './RenderColumn';
// import TranslateTopNav from './TranslateTopNav';

interface LanguageDropdownProps {
  languageOptions: SelectedLanguage[];
  isFor: 'docs' | 'video';
  hasJoyride?: boolean;
  // handleOpenDropdown: () => void;
}

const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  languageOptions,
  isFor,
  hasJoyride = false,
  // handleOpenDropdown,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { supportedLanguages } = useSupportedLanguageStore();

  const fileIdFromParams = searchParams.get('fileId');
  const hasTranslationLanguage = searchParams.get('translationLanguage');
  const { user } = useAuthStore();

  // const { user } = useAuthStore();
  // const { getUserTranslateDocs } = useTranslateQuery();
  // const fileIdFromParams = searchParams.get('fileId');

  const { postTranslate, showTranslatedTranscript, docsQueueTranslate } =
    useTranslate();

  // const { logsParameter: geoInfo } = useLogStore();
  // const { transcription } = useVideoStore();

  // const [searchParams] = useSearchParams();
  // const processId = searchParams.get('processId');

  const { setTranslatedSentencesDetails } = useIdiomsStore([
    'setTranslatedSentencesDetails',
  ]);

  const {
    setSelectedLanguageValue,
    setSelectedLanguageLabel,
    setIsTranslatingTranscript,
    selectedPlatform,
    setTranslatedMarkdownData,
    setShowTranslatedData,
    setShowTranslatedCloseCaption,
    setTranslationTargetLanguage,
    setTranslatedProgress,
    setHideTranslatedData,
  } = useTranslatedStore([
    'setSelectedLanguageValue',
    'setSelectedLanguageLabel',
    'setIsTranslatingTranscript',
    'selectedPlatform',
    'setTranslatedMarkdownData',
    'setShowTranslatedData',
    'setShowTranslatedCloseCaption',
    'setTranslationTargetLanguage',
    'setTranslatedProgress',
    'setHideTranslatedData',
  ]);

  const handleLanguageSelect = async (language: SelectedLanguage) => {
    // setSelectedLanguage(language);
    if (isFor === 'video') {
      try {
        const response = await postTranslate(language);
        let data = response[0];

        if (!data) {
          data = response;
        }
        setTranslatedSentencesDetails([]);
        // setShowTranslatedData([]);
        setShowTranslatedCloseCaption([]);
        setIsTranslatingTranscript(true);
        setSelectedLanguageValue(language.value);
        setSelectedLanguageLabel(language.label);
        setTranslationTargetLanguage(language);
        setTranslatedProgress(0);
        setHideTranslatedData(false);
        showTranslatedTranscript({
          target_translation_iso_code: data.target_translation_iso_code,
        });

        setSearchParams(
          (prevParams) => {
            prevParams.set(
              'translationLanguage',
              language.value.toLocaleLowerCase(),
            );

            prevParams.set(
              'translationService',
              selectedPlatform.toLocaleLowerCase(),
            );
            return prevParams;
          },
          { replace: true },
        );
      } catch (error) {
        const { message } = extractServerErrorMessage(error);

        toast({
          variant: 'destructive',
          title: 'Something went wrong!',
          description:
            message || 'Please wait for the other translation to finish',
        });
      }
    }

    if (isFor === 'docs') {
      try {
        if (hasTranslationLanguage) {
          setSearchParams(
            (prevParams) => {
              prevParams.delete('translationLanguage');
              return prevParams;
            },
            { replace: true },
          );
        }

        await docsQueueTranslate({
          _id: fileIdFromParams!,
          language_translation_iso_code: language.value,
          created_by: user?._id,
        });

        setSearchParams(
          (prevParams) => {
            prevParams.set(
              'translationLanguage',
              language.value.toLocaleLowerCase(),
            );
            return prevParams;
          },
          { replace: true },
        );

        setIsTranslatingTranscript(true);
        setTranslatedProgress(0);
        setHideTranslatedData(false);
        setTranslatedMarkdownData({
          splits: [],
          _id: '',
          original_document_id: '',
        });
        setSelectedLanguageValue(language.value);
        setSelectedLanguageLabel(language.label);
        setTranslationTargetLanguage(language);
      } catch (error) {
        const { message } = extractServerErrorMessage(error);

        toast({
          variant: 'destructive',
          title: 'Something went wrong!',
          description:
            message || 'Please wait for the other translation to finish.',
        });
      }
    }
  };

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
      case 'docs':
        return languageOptionsDocs;
      default:
        return languageOptions;
        break;
    }
  };

  return (
    <div
      className={cn(
        'seletTranslationsLanguageDropdown flex flex-col p-2 gap-3 bg-background-main w-full py-2',
        isFor === 'docs' && 'p-0',
      )}
    >
      {/* {isFor === 'video' && (
        <div className="flex">
          <TranslateTopNav />
        </div>
      )} */}
      <div className="flex w-full">
        <RenderColumn
          languageOptions={renderLanguages(
            isFor === 'video' ? selectedPlatform : 'docs',
          )}
          // selectedLanguage1={selectedLanguage}
          handleLanguageSelect={handleLanguageSelect}
          columns={calculateColumns()}
          isFor={isFor}
          hasJoyride={hasJoyride}
          // handleOpenDropdown={handleOpenDropdown}
        />
      </div>
    </div>
  );
};

export default LanguageDropdown;
