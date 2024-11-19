import Icon from '@/assets/icons/Icon';
import { Track } from '@/components/customs/Video/VideoPlayer';
import { userVideoInfoService } from '@/dataServices/salina';
import {
  getVttLink,
  IGetVttLinkRequestPayload,
} from '@/dataServices/salina/new-workflow/vttFileService';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function useVideojsOption({ url }: { url: string }) {
  const [searchParams] = useSearchParams();

  const translationLanguageFromParams = searchParams.get('translationLanguage');
  const translationServiceFromParams = searchParams.get('translationService');
  const processIdFromParams = searchParams.get('processId');

  const { getUserVideoInfo } = userVideoInfoService();

  const { videoDetails } = transcribeStore(['videoDetails']);
  const { status } = useVideoStore(['status']);
  const { showTranslatedCloseCaption, translationTargetLanguage } =
    useTranslatedStore([
      'showTranslatedCloseCaption',
      'translationTargetLanguage',
    ]);

  const [vttLink, setVttLink] = useState({
    original: '',
    translated: '',
  });

  const handleGetVttLink = async (payload: IGetVttLinkRequestPayload) => {
    try {
      const response = await getVttLink(payload);

      setVttLink({
        original: response.original,
        translated: response.translated,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const videoOptions = useMemo(() => {
    return {
      autoplay: false,
      controls: true,
      fluid: true,
      enableSmoothSeeking: true,
      experimentalSvgIcons: true,

      icons: {
        play: {
          filled: <Icon.PlayIcon className="w-[2rem]" />,
        },
      },

      enableDocumentPictureInPicture: true,
      responsive: true,
      preload: 'auto',
      crossOrigin: 'anonymous',

      controlBar: {
        volumePanel: {
          inline: false,
        },
        timeDivider: true,
        currentTimeDisplay: true,
        durationDisplay: true,
        remainingTimeDisplay: false,

        chaptersButton: true,
        playToggle: false,
        pictureInPictureToggle: true,
      },
      language: 'english',
      userActions: {
        hotkeys: true,
      },

      sources: [
        {
          src: url || '', // Replace with your video URL
          type: 'video/mp4',
        },
      ],

      tracks: [
        vttLink.original && {
          kind: 'captions',
          src: vttLink.original,
          srclang: '',
          label: videoDetails?.transcribe_language,
          default: true,
        },
        vttLink.translated && {
          kind: 'captions',
          src: vttLink.translated,
          srclang: translationLanguageFromParams || '',
          label: translationTargetLanguage.label,
        },
      ].filter(Boolean) as Track[],
    };
  }, [
    url,
    vttLink,
    videoDetails,
    translationLanguageFromParams,
    translationTargetLanguage,
  ]);

  const handleFetchSynchronously = async () => {
    if (processIdFromParams && status === 'complete') {
      await getUserVideoInfo({ _id: processIdFromParams });

      handleGetVttLink({
        process_id: processIdFromParams!,
        original_language: 'en',
        ...(translationLanguageFromParams &&
          showTranslatedCloseCaption.length && {
            target_language: translationLanguageFromParams,
          }),
        ...(translationServiceFromParams &&
          showTranslatedCloseCaption.length && {
            translation_model: translationServiceFromParams,
          }),
      });
    }
  };

  useEffect(() => {
    handleFetchSynchronously();
  }, [processIdFromParams, status, showTranslatedCloseCaption]);

  return videoOptions;
}
