import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { allLanguage } from '@/lib/static/languages/Languages';
import { cn } from '@/lib/utils';
import VideoCloseCaption from '@/pages/mainpages/VideoCloseCaption';
import VideoTranscript from '@/pages/mainpages/VideoTranscript';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import VideoLanguageDropdown from '../Translate/VideoLanguageDropdown';
import { Flex } from '../Wrappers';
import { EditingProvider } from '../Wrappers/EditingContext';

type Props = {
  hideHeader?: boolean;
};

const TranscriptWithCC = ({ hideHeader }: Props) => {
  const [isCCSelected, setIsCCSelected] = useState(true);

  const { pathname } = useLocation();
  const isInChapter = pathname.includes('chapter');

  const { videoDetails, processStatus } = transcribeStore([
    'videoDetails',
    'processStatus',
  ]);
  const {
    translationTargetLanguage,
    hideTranslatedData,
    isTranslatingTranscript,
    translatedProgress,
  } = useTranslatedStore([
    'translationTargetLanguage',
    'hideTranslatedData',
    'isTranslatingTranscript',
    'translatedProgress',
  ]);

  return (
    <EditingProvider>
      <div
        className={cn(
          'mt-4 h-full space-y-4',
          isInChapter && 'mt-0 border-l-2 py-4',
        )}
      >
        <div
          className={cn(
            'flex w-full items-center justify-between px-4',
            hideHeader && 'hidden',
          )}
        >
          <Flex className="w-fit gap-2">
            <Select
              defaultValue="closed_caption"
              onValueChange={(e) => {
                setIsCCSelected(e === 'closed_caption');
              }}
            >
              <SelectTrigger
                className="m-0 w-40 border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph focus:ring-0"
                defaultValue="closed_caption"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="closed_caption">Closed Caption</SelectItem>
                <SelectItem value="transcript">Transcript</SelectItem>
              </SelectContent>
            </Select>
            <div
              className={cn(
                'flex gap-2',
                translationTargetLanguage.label &&
                  !hideTranslatedData &&
                  'bg-transparent',
                isInChapter && 'hidden',
                'hidden',
              )}
            >
              <DropdownMenu>
                <DropdownMenuTrigger
                  disabled={
                    isTranslatingTranscript ||
                    processStatus?.statusInPercentage !== ''
                  }
                  className="flex items-center gap-2 focus-visible:outline-none"
                >
                  <Button
                    id="languages-button-transcriptcc"
                    variant="outline"
                    icon={<Icon.ArrowDownHalfTriangle className="w-4" />}
                    childClass="flex-row-reverse"
                    disabled={
                      isTranslatingTranscript ||
                      processStatus?.statusInPercentage !== ''
                    }
                    className="bg-input-and-foreground-main hover:bg-hover-main hover:text-text-paragraph"
                  >
                    {translationTargetLanguage.label && !hideTranslatedData
                      ? `${translationTargetLanguage.label}`
                      : videoDetails?.transcribe_language || 'English'}
                  </Button>
                  {isTranslatingTranscript && !hideTranslatedData && (
                    <div className="flex items-center gap-2">
                      <AnimatedLoader className="text-text-paragraph" />
                      <span className="text-text-paragraph">
                        {translatedProgress} %
                      </span>
                    </div>
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent className="-translate-x-4 translate-y-2">
                  <VideoLanguageDropdown
                    isVideo
                    languageOptions={allLanguage}
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Flex>
          {!isCCSelected && (
            <p className="hidden w-fit text-sm text-primary-500">
              {videoDetails?.transcribe_word_timestamps
                ? 'Salina '
                : 'YouTube '}
              Transcript
            </p>
          )}
        </div>

        {isCCSelected ? (
          <div className={cn('h-full', isInChapter && 'py-4')}>
            <VideoCloseCaption />
          </div>
        ) : (
          <div className={cn('h-full pl-6', isInChapter && 'pl-0')}>
            <VideoTranscript />
          </div>
        )}
      </div>
    </EditingProvider>
  );
};

export default TranscriptWithCC;
