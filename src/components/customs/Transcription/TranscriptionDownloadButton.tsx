/* eslint-disable no-nested-ternary */
import Download from '@/assets/icons/Download';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';
import { useDownloadTranscriptService } from '@/dataServices/salina/downloadTranscript';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { allLanguage } from '@/lib/static/languages/Languages';
import { cn, getTranslationService } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const TrancriptionDownloadButton = ({
  disableClick,
}: {
  disableClick?: boolean;
}) => {
  const [searchParams] = useSearchParams();

  const processId = searchParams.get('processId');

  const { processStatus, videoDetails } = transcribeStore([
    'processStatus',
    'videoDetails',
  ]);
  const translationLanguage = searchParams.get('translationLanguage');
  const translationService = searchParams.get('translationService');

  const { status, transcodedData } = useVideoStore([
    'status',
    'transcodedData',
  ]);

  const {
    showTranslatedData,
    translationTargetLanguage,
    isWordCountMatch,
    isTranslatingTranscript,
  } = useTranslatedStore([
    'showTranslatedData',
    'translationTargetLanguage',
    'isWordCountMatch',
    'isTranslatingTranscript',
  ]);

  const { downloadTranscript } = useDownloadTranscriptService();

  const { mutateAsync: downloadTranscriptMutation } =
    useMutation(downloadTranscript);

  const transcribedLanguageCode = allLanguage.filter((item) =>
    transcodedData && transcodedData.transcript
      ? item.value === transcodedData.transcript[0]?.language_code
      : item.value === 'en',
  );

  const handleDownloadTranscript = (
    fileType: 'srt' | 'vtt' | 'txt',
    isTranslation: boolean,
  ) => {
    if (processId) {
      downloadTranscriptMutation(
        {
          process_id: processId,
          type: fileType,

          ...(isTranslation && { origin_translation_iso_code: 'en' }),

          ...(isTranslation &&
            isTranslation && {
              target_translation_iso_code: translationLanguage,
            }),

          ...(translationService &&
            isTranslation && {
              model_used: getTranslationService(isWordCountMatch),
            }),
        },
        {
          onSuccess: (response: any) => {
            const blob = new Blob([response], {
              type: 'text/plain',
            });

            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = `${videoDetails?.transcription_name || ''}(Transcribed - ${
              isTranslation
                ? translationTargetLanguage.label
                : videoDetails?.transcribe_language
            }).${fileType}`;
            link.click();
          },
          onError: (error: any) => {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: error.response?.data.message || errorLang.tryAgain,
            });
          },
        },
      );
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={
          !!processStatus?.statusInPercentage ||
          status !== 'complete' ||
          isTranslatingTranscript
        }
        className={cn(
          'disabled:pointer-events-none disabled:opacity-50',
          disableClick && 'pointer-events-none',
        )}
      >
        <TooltipWrapper
          content="Download"
          tooltipContentProps={{
            align: 'start',
          }}
        >
          <Button
            id="transcription-salina-download-transcript"
            icon={<Download className="h-5 w-5 text-icon-main" />}
            variant="ghost"
            className="p-2 !text-[14px] hover:bg-hover-icon"
            childClass={cn(
              'capitalize font-semibold flex-row-reverse !text-[14px]',
            )}
          >
            {/* {transcriptionLang.button.download} */}
          </Button>
        </TooltipWrapper>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="px-2">
        <DropdownMenuItem
          id="transcription-salina-download-transcript-srt"
          key="srt"
          textValue="srt"
          className="cursor-pointer"
          onClick={() => {
            handleDownloadTranscript('srt', false);
          }}
        >
          {`Transcribe_${
            transcribedLanguageCode.length > 0
              ? transcribedLanguageCode[0].value
              : 'en'
          }_SRT`}
        </DropdownMenuItem>
        <DropdownMenuItem
          id="transcription-salina-download-transcript-vvt"
          key="vtt"
          textValue="vtt"
          className="cursor-pointer"
          onClick={() => {
            handleDownloadTranscript('vtt', false);
          }}
        >
          {`Transcribe_${
            transcribedLanguageCode.length > 0
              ? transcribedLanguageCode[0].value
              : 'en'
          }_VTT`}
        </DropdownMenuItem>
        <DropdownMenuItem
          id="transcription-salina-download-transcript-txt"
          key="txt"
          textValue="txt"
          className="cursor-pointer"
          onClick={() => {
            handleDownloadTranscript('txt', false);
          }}
        >
          {`Transcribe_${
            transcribedLanguageCode.length > 0
              ? transcribedLanguageCode[0].value
              : 'en'
          }_TXT`}
        </DropdownMenuItem>
        {translationTargetLanguage.label && showTranslatedData.length > 0 && (
          <>
            <DropdownMenuItem
              id="translation-salina-download-transcript-srt"
              key="srt"
              textValue="srt"
              className="cursor-pointer"
              onClick={() => {
                handleDownloadTranscript('srt', true);
              }}
            >
              {`Translate_${translationTargetLanguage.value}_SRT`}
            </DropdownMenuItem>
            <DropdownMenuItem
              id="translation-salina-download-transcript-vtt"
              key="vtt"
              textValue="vtt"
              className="cursor-pointer"
              onClick={() => {
                handleDownloadTranscript('vtt', true);
              }}
            >
              {`Translate_${translationTargetLanguage.value}_VTT`}
            </DropdownMenuItem>
            <DropdownMenuItem
              id="translation-salina-download-transcript-txt"
              key="txt"
              textValue="txt"
              className="cursor-pointer"
              onClick={() => {
                handleDownloadTranscript('txt', true);
              }}
            >
              {`Translate_${translationTargetLanguage.value}_TXT`}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default TrancriptionDownloadButton;
