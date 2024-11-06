import getFileLinksService from '@/dataServices/salina/getFileLink';
import userVideoInfoService from '@/dataServices/salina/getVideoInfo';
import { TRANSCRIPT_YT } from '@/lib/constants';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';

type GetVideoDetailsProps = {
  processId?: string;
  isChunking?: boolean;
};

export const useVideo = () => {
  const { userVideoInfo } = userVideoInfoService();
  const { getFileLinks } = getFileLinksService();
  const { mutateAsync, isLoading } = useMutation(userVideoInfo);
  const [searchParams] = useSearchParams();
  const id = searchParams.get('processId');
  const {
    setTranscriptDetails,
    videoLink,
    setVideoLink,
    setVideoDetails,
    setCloseCaptionDetails,
    // setWordTranscriptDetails,
    currentTimestamp,
  } = transcribeStore([
    'setTranscriptDetails',
    'videoLink',
    'setVideoLink',
    'setVideoDetails',
    'setCloseCaptionDetails',
    // setWordTranscriptDetails,
    'currentTimestamp',
  ]);

  const getVideoDetailsPayload = ({
    isChunking,
    processId,
  }: GetVideoDetailsProps) => {
    const payload = {
      _id: id! || processId,
    };

    if (!isChunking) {
      return payload;
    }

    return {
      ...payload,
      current_timestamp: currentTimestamp, // 00:00:00.000
      timestamp_min_range: 2,
    };
  };

  const getTranscript = async (length?: number) => {
    const payload = {
      _id: id!,
      length,
    };

    try {
      const response = await mutateAsync(payload);
      const { data } = response;

      const transcription: ITranscribeSchema = data[0];
      // setWordTranscriptDetails(transcription?.transcribe_word_timestamps);

      if (!length) {
        // @ts-ignore
        setCloseCaptionDetails(transcription?.transcribe_timestamps!);
      }

      if (length) {
        setTranscriptDetails(transcription?.transcribe_timestamps);
      }
    } catch (error) {
      console.error(error);
      // redirectToHome();
    }
  };

  const getVideoDetails = async (props?: GetVideoDetailsProps) => {
    const isChunking = props?.isChunking;
    const processId = props?.processId;

    // const payload = {
    //   _id: id!,s
    //   current_timestamp: currentTimestamp, // 00:00:00.000
    //   timestamp_min_range: 2,
    // };

    const payload = getVideoDetailsPayload({ isChunking, processId });

    try {
      const response = await mutateAsync(payload);
      const { data } = response;

      const transcription: ITranscribeSchema = data[0];

      if (!isChunking) {
        if (transcription.file_type === TRANSCRIPT_YT) {
          if (transcription.video_source !== videoLink) {
            setVideoLink(transcription.video_source);
          }
        } else {
          const videoLinkResponse = await getFileLinks({ process_id: id! });

          if (
            videoLinkResponse.data[0].stream_video_url !== videoLink &&
            videoLink === ''
          ) {
            setVideoLink(videoLinkResponse.data[0].stream_video_url);
          }
          if (videoLink === '')
            setVideoLink(videoLinkResponse.data[0].stream_video_url);
        }
        setVideoDetails(transcription);
        // @ts-ignore
        setCloseCaptionDetails(transcription?.transcribe_timestamps!);
      } else {
        setVideoDetails(transcription);
        // @ts-ignore
        setCloseCaptionDetails(transcription?.transcribe_timestamps!);
      }
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      if (message === 'not found') {
        getVideoDetails(props);
        return;
      }

      console.error(error);
      // redirectToHome();
    }
  };

  const isVideoDetailsLoading = isLoading;

  return {
    getTranscript,
    getVideoDetails,
    isVideoDetailsLoading,
  };
};
