import { allLanguage } from '@/lib/static/languages/Languages';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import { memo, useMemo } from 'react';
import HeaderLink from '../HeaderLink';
import TranscriptSelector from '../TranscriptSelector';
import VideoTranslateButton from '../VideoTranslateButton';
import { Language } from './TranslationsHeader';
import DetectSpeakerButton from '../DetectSpeakerButton';
import { Button } from '@/components/ui';
import Icon from '@/assets/icons/Icon';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';
import { transcribeStore } from '@/zustand/stores';
import SentencesHeader from '../SentencesHeader';
import { useSearchParams } from 'react-router-dom';
import SearchButtonForTranscript from '../SearchButtonForTranscript';

const TranscriptPanelHeader = () => {
  /**  ******************* HOOKS ******************* */

  const { setIsTranscriptEditing } = transcribeStore([
    'setIsTranscriptEditing',
  ]);

  const [searchParams] = useSearchParams();
  const processIdFromParams = searchParams.get('processId');

  /**  ******************* HOOKS ******************* */

  return (
    <div
      className="py-2 px-4 flex justify-between !overflow-x-auto scrollbar bg-background-main border-b-[1px] border-gray-500/50"
      style={
        {
          '--customPaddingX': '15px', // 👈 works fine
          //   overflow: 'auto',
        } as React.CSSProperties
      }
    >
      <div className="flex px-[var(--customPaddingX)]">
        <HeaderLink />
      </div>

      <div className="flex  justify-center items-center gap-2 border-x-2 border-gray-500 px-[var(--customPaddingX)]">
        <TranscriptSelector />
        <VideoTranslateButtonParent />
        <SearchButtonForTranscript />
      </div>

      <div className="flex items-center gap-2 px-[var(--customPaddingX)]">
        <TooltipWrapper side="bottom" content="Edit Transcript">
          <Button
            id="transcript-edit-button"
            icon={
              <Icon.Edit className="aspect-square text-icon-main cursor-pointer w-5 h-5" />
            }
            variant="ghost"
            className="cursor-pointer rounded-md hover:bg-hover-dropdown duration-300 px-2"
            onClick={() => {
              setIsTranscriptEditing(true);
            }}
          />
        </TooltipWrapper>
        <SentencesHeader
          processIdFromParams={processIdFromParams}
          isTranslatingTranscript={false}
          hideTranslatedData={false}
        />
        <DetectSpeakerButton />
      </div>
    </div>
  );
};

export default memo(TranscriptPanelHeader);

const VideoTranslateButtonParent = () => {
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
      // ...sieveLanguagesMemo,
      // ...yandexLanguagesMemo,
      ...googleLanguagesMemo,
    ];
    const uniqueLanguages = new Map();

    combined.forEach((language) => {
      uniqueLanguages.set(language.value, language);
    });

    return Array.from(uniqueLanguages.values()).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [allLanguage]);

  return (
    <VideoTranslateButton
      combinedSupportedLanguage={combinedSupportedLanguage}
    />
  );
};
