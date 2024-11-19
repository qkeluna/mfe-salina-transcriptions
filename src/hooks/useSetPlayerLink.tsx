import { uploadFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { transcribeStore } from '@/zustand/stores/transcribeStore';

type Props = {
  file_name: string;
  audioUrl: string;
  videoUrl: string;
};

export const useSetPlayerLink = () => {
  const { setVideoLink } = transcribeStore(['setVideoLink']);

  const setPlayerLink = ({ file_name, audioUrl, videoUrl }: Props) => {
    if (file_name) {
      if (uploadFileTypeChecker(file_name) === 'audio') {
        return setVideoLink(audioUrl);
      }
      return setVideoLink(videoUrl);
    }

    return setVideoLink('');
  };

  return { setPlayerLink };
};
