import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Icon from '@/assets/icons/Icon';
import { cn } from '@/lib/utils';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { allLanguage } from '@/lib/static/languages/Languages';
import { IProgressiveTranslation } from '@/zustand/stores/videoStore';
import VideoCloseCaption from '@/pages/mainpages/VideoCloseCaption';
import VideoTranscript from '@/pages/mainpages/VideoTranscript';
import { Flex } from '../Wrappers';
import VideoLanguageDropdown from '../Translate/VideoLanguageDropdown';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';

interface Props {
  setParsedCloseCaption?: React.Dispatch<
    React.SetStateAction<IProgressiveTranslation[]>
  >;
}

/**
 * Render the transcript with closed caption options and manage the selection state.
 * @param {Function} setParsedCloseCaption - Function to set the parsed close caption data.
 */
const TranscriptWithCC = ({ setParsedCloseCaption }: Props) => {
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
    <div
      className={cn(
        'h-full mt-4 space-y-4',
        isInChapter && 'border-l-2 mt-0 py-4',
      )}
    >
      <div className="flex justify-between w-full px-4 items-center ">
        <Flex className="gap-2 w-fit">
          <Select
            defaultValue="closed_caption"
            onValueChange={(e) => {
              setIsCCSelected(e === 'closed_caption');
            }}
          >
            <SelectTrigger
              className=" focus:ring-0 m-0 w-40 hover:bg-hover-main bg-input-and-foreground-main text-text-paragraph border-stroke-card"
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
                  className="hover:bg-hover-main hover:text-text-paragraph"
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
                  setParsedCloseCaption={setParsedCloseCaption}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </Flex>
        {!isCCSelected && (
          <p className="text-sm text-primary-500 w-fit hidden">
            {videoDetails?.transcribe_word_timestamps ? 'Salina ' : 'YouTube '}
            Transcript
          </p>
        )}
      </div>

      {isCCSelected ? (
        <div className={cn('h-[calc(100vh-126px)]', isInChapter && 'py-4')}>
          <VideoCloseCaption />
        </div>
      ) : (
        <div
          className={cn('h-[calc(100vh-126px)] pl-6', isInChapter && 'pl-0')}
        >
          <VideoTranscript />
        </div>
      )}
    </div>
  );
};

export default TranscriptWithCC;
