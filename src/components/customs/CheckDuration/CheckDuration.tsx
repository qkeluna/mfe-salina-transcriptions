import ReactPlayer from 'react-player';
import { modalLang } from '@/lib/lang/modalLang';
import { ILinkUpload } from '@/lib/typings/ILinkUpload';
import { forwardRef } from 'react';
import axios from 'axios';
import {
  extractServerErrorMessage,
  secondsToDuration,
} from '@/lib/helpers/stringHelpers';
import { MINIMUM_DURATION, YT_VIDEO_DETAILS_API } from '@/lib/constants';
import { toast } from '@/components/ui/use-toast';

interface Props {
  video: ILinkUpload;
  setVideo: any;
  defaultValue: ILinkUpload;
}

const CheckDuration = forwardRef<HTMLFormElement, Props>(
  ({ video, setVideo, defaultValue }: Props, ref: any) => {
    const addLinks = async (duration: number) => {
      if (!ref.current) return;
      const currentLink = ref?.current?.uploadLink?.value;

      try {
        const response = await axios.get(
          `${YT_VIDEO_DETAILS_API}${currentLink}`,
        );

        const vidInfo = {
          title: response.data.title,
          duration: secondsToDuration(duration),
          id: Math.random() * 9999,
          link: video.url,
        };

        setVideo((prev: ILinkUpload) => ({
          ...defaultValue,
          validLinks: [...prev.validLinks, vidInfo],
        }));
        ref.current.reset();
      } catch (error) {
        const { message } = extractServerErrorMessage(error);
        toast({
          variant: 'destructive',
          title: 'Something went wrong',
          description: message || 'Error to check duration',
        });
        // throw new Error(`${err}`);
      }
    };

    const handleDuration = (duration: number) => {
      const isLessThanMinDuration = duration < MINIMUM_DURATION;

      setTimeout(() => {
        if (isLessThanMinDuration) {
          setVideo((prev: ILinkUpload) => ({
            ...prev,
            loading: false,
            error: modalLang.uploadVideo.err.link.duration,
          }));

          return;
        }

        addLinks(duration);
      }, 1000);
    };

    const handleError = () =>
      setTimeout(
        () =>
          setVideo((prev: ILinkUpload) => ({
            ...prev,
            error: modalLang.uploadVideo.err.link.url,
            loading: false,
          })),
        1000,
      );

    return (
      <ReactPlayer
        url={video.url}
        style={{
          display: 'none',
        }}
        onDuration={handleDuration}
        onError={handleError}
      />
    );
  },
);

export default CheckDuration;
